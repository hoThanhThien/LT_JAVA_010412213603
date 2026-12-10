"use client";

import { useRef, useState } from "react";
import type { ActionType, ProColumns } from "@ant-design/pro-components";
import { ProTable } from "@ant-design/pro-components";
import { EllipsisIcon } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { OrderListType } from "@/schemaValidations/order.schema";
import orderApiRequests from "@/apiRequests/order";
import { toast } from "react-toastify";
import { Tag } from "antd";
import { Detail } from "./detail";
import PaymentConfirmModal from "@/components/manage/payment-confirm-modal";
import { useHydrated } from "@/hooks/use-hydrated";
import { formatCurrency, handleErrorApi } from "@/lib/utils";

export default function EmployeeOrder() {
  const mounted = useHydrated();
  const actionRef = useRef<ActionType>(null);

  const [openViewDetail, setOpenViewDetail] = useState<boolean>(false);
  const [dataViewDetail, setDataViewDetail] = useState<OrderListType | null>(
    null
  );
  const [confirmPaymentOrder, setConfirmPaymentOrder] =
    useState<OrderListType | null>(null);
  const [loading, setLoading] = useState(false);

  const refreshTable = () => {
    actionRef.current?.reload();
  };

  // Hàm fetch data riêng để có thể gọi lại khi cần
  const fetchData = async (page: number, size: number) => {
    setLoading(true);
    try {
      // API thường yêu cầu page bắt đầu từ 0
      const apiPage = page - 1;
      const query = await orderApiRequests.employeeOrder(apiPage, size);
      const res = query.payload;

      if (res.data) {
        return {
          data: res.data.result || [],
          success: true,
          total: res.data.meta.totalElements || 0,
        };
      }
      return { data: [], success: false, total: 0 };
    } catch (error) {
      console.error("Failed to fetch orders:", error);
      return { data: [], success: false, total: 0 };
    } finally {
      setLoading(false);
    }
  };

  if (!mounted) {
    return null;
  }

  const columns: ProColumns<OrderListType>[] = [
    {
      dataIndex: "index",
      valueType: "indexBorder",
      width: 48,
    },
    {
      title: "Mã đơn",
      dataIndex: "id",
      copyable: true,
    },
    {
      title: "Họ tên",
      dataIndex: "username",
      render: (_, entity) => (
        <div className="inline-flex flex-wrap items-center gap-1.5">
          <span>{entity.username}</span>
          {entity.guestOrder && <Tag color="purple">Vãng lai</Tag>}
        </div>
      ),
    },
    {
      title: "Số điện thoại",
      dataIndex: "phone",
    },
    {
      title: "Địa chỉ",
      dataIndex: "address",
    },
    {
      title: "Dịch vụ",
      dataIndex: "serviceCategoryName",
    },
    {
      title: "Trạng thái",
      dataIndex: "orderStatus",
      align: "center",
      render: (_, entity) => (
        <Tag color={entity.orderStatus === "DONE" ? "green" : "gold"}>
          {entity.orderStatus === "DONE" ? "Hoàn thành" : "Đang xử lý"}
        </Tag>
      ),
    },
    {
      title: "Thanh toán",
      dataIndex: "paymentStatus",
      align: "center",
      render: (_, entity) =>
        entity.paymentStatus === "PAID" ? (
          <Tag color="green">Đã thanh toán</Tag>
        ) : entity.paymentStatus === "CANCELLED" ? (
          <Tag color="red">Đã hủy</Tag>
        ) : (
          <Tag color="orange">Chờ thanh toán</Tag>
        ),
    },
    {
      title: "Tổng tiền",
      dataIndex: "totalAmount",
      render: (_, entity) => <span>{formatCurrency(entity.totalAmount)}</span>,
    },
    {
      hideInSearch: true,
      align: "center",
      render(_, entity) {
        return (
          <>
            <DropdownMenu modal={false}>
              <DropdownMenuTrigger asChild>
                <EllipsisIcon className="cursor-pointer" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {entity.orderStatus !== "DONE" && (
                  <DropdownMenuItem
                    className="cursor-pointer"
                    onClick={async () => {
                      try {
                        setLoading(true);
                        const result = await orderApiRequests.updateByEmployee(
                          entity.id
                        );
                        toast.success(result.payload.message, {
                          position: "bottom-left",
                          autoClose: 3000,
                          hideProgressBar: false,
                          closeOnClick: false,
                        });
                        refreshTable();
                      } catch (error) {
                        handleErrorApi({ error });
                      } finally {
                        setLoading(false);
                      }
                    }}
                  >
                    Hoàn thành
                  </DropdownMenuItem>
                )}
                {entity.paymentStatus !== "PAID" &&
                  entity.paymentStatus !== "CANCELLED" && (
                    <DropdownMenuItem
                      onClick={() => setConfirmPaymentOrder(entity)}
                      className="cursor-pointer font-medium text-emerald-700"
                    >
                      Xác nhận thanh toán
                    </DropdownMenuItem>
                  )}
                <DropdownMenuItem
                  onClick={() => {
                    setOpenViewDetail(true);
                    setDataViewDetail(entity);
                  }}
                  className="cursor-pointer"
                >
                  Xem chi tiết
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </>
        );
      },
    },
  ];

  return (
    <>
      <ProTable<OrderListType>
        columns={columns}
        actionRef={actionRef}
        cardBordered
        search={false}
        scroll={{ x: "max-content" }}
        request={async (params) => {
          return await fetchData(params.current ?? 1, params.pageSize ?? 10);
        }}
        rowKey="id"
        pagination={{
          defaultPageSize: 10,
          showSizeChanger: true,

          showTotal: (total, range) => (
            <div>
              {range[0]}-{range[1]} trên {total} dòng
            </div>
          ),
        }}
        headerTitle="Quản lý đơn hàng"
        loading={loading}
      />
      <Detail
        openViewDetail={openViewDetail}
        setOpenViewDetail={setOpenViewDetail}
        dataViewDetail={dataViewDetail}
        setDataViewDetail={setDataViewDetail}
      />
      <PaymentConfirmModal
        open={Boolean(confirmPaymentOrder)}
        onClose={() => setConfirmPaymentOrder(null)}
        role="employee"
        order={confirmPaymentOrder}
        onSuccess={refreshTable}
      />
    </>
  );
}
