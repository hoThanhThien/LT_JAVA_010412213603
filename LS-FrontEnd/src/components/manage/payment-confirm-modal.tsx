"use client";

import { useState } from "react";
import { Button, Divider, Form, Input, Modal, Radio } from "antd";
import { toast } from "react-toastify";
import paymentApiRequests, { PaymentStaffRole } from "@/apiRequests/payment";
import { formatCurrency, handleErrorApi } from "@/lib/utils";

interface PaymentConfirmModalProps {
  open: boolean;
  onClose: () => void;
  role: PaymentStaffRole;
  order: {
    id: number;
    username?: string | null;
    totalAmount?: number | null;
  } | null;
  onSuccess: () => void;
}

export default function PaymentConfirmModal({
  open,
  onClose,
  role,
  order,
  onSuccess,
}: PaymentConfirmModalProps) {
  const [form] = Form.useForm();
  const [submitting, setSubmitting] = useState(false);

  const handleClose = () => {
    form.resetFields();
    onClose();
  };

  const handleFinish = async (values: {
    paymentMethod: "CASH" | "VIETQR_BANK_TRANSFER";
    externalTransactionId?: string;
    note?: string;
  }) => {
    if (!order || submitting) return;
    setSubmitting(true);
    try {
      const res = await paymentApiRequests.confirmPayment(role, order.id, {
        paymentMethod: values.paymentMethod,
        externalTransactionId: values.externalTransactionId?.trim() || undefined,
        note: values.note?.trim() || undefined,
      });
      toast.success(res.payload.message);
      handleClose();
      onSuccess();
    } catch (error) {
      handleErrorApi({ error });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      title={
        order ? `Xác nhận thanh toán đơn #${order.id}` : "Xác nhận thanh toán"
      }
      open={open}
      onCancel={handleClose}
      destroyOnClose={true}
      confirmLoading={submitting}
      footer={[
        <Button key="cancel" onClick={handleClose}>
          Hủy
        </Button>,
        <Button
          key="submit"
          type="primary"
          loading={submitting}
          onClick={() => form.submit()}
        >
          Xác nhận đã thu tiền
        </Button>,
      ]}
    >
      <Divider />
      {order && (
        <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50/70 px-3.5 py-2.5 text-sm">
          <div>
            Khách hàng: <strong>{order.username || "Khách hàng"}</strong>
          </div>
          <div>
            Số tiền thu:{" "}
            <strong className="text-amber-800">
              {formatCurrency(order.totalAmount ?? 0)}
            </strong>
          </div>
        </div>
      )}

      <Form
        form={form}
        layout="vertical"
        initialValues={{ paymentMethod: "CASH" }}
        onFinish={handleFinish}
      >
        <Form.Item
          label="Phương thức thanh toán"
          name="paymentMethod"
          rules={[{ required: true, message: "Vui lòng chọn phương thức" }]}
        >
          <Radio.Group>
            <Radio value="CASH">Tiền mặt tại quầy / giao nhận</Radio>
            <Radio value="VIETQR_BANK_TRANSFER">Chuyển khoản ngân hàng</Radio>
          </Radio.Group>
        </Form.Item>

        <Form.Item
          label="Mã giao dịch ngân hàng (tùy chọn)"
          name="externalTransactionId"
        >
          <Input placeholder="VD: FT26123456789 (nếu khách chuyển khoản)" />
        </Form.Item>

        <Form.Item label="Ghi chú xác nhận (tùy chọn)" name="note">
          <Input.TextArea
            rows={2}
            maxLength={255}
            placeholder="VD: Nhân viên thu tiền mặt khi giao đồ"
          />
        </Form.Item>
      </Form>
    </Modal>
  );
}
