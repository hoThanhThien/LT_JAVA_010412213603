"use client";

import { useRef, useState } from "react";
import type { ActionType, ProColumns } from "@ant-design/pro-components";
import { ProTable } from "@ant-design/pro-components";
import { Button, Card, Input, Select, Tag } from "antd";
import { Building2, Landmark, RefreshCw, SearchCheck } from "lucide-react";
import Link from "next/link";
import { toast } from "react-toastify";
import paymentApiRequests from "@/apiRequests/payment";
import { PaymentRecordType } from "@/schemaValidations/payment.schema";
import { useHydrated } from "@/hooks/use-hydrated";
import { formatCurrency, formatDate, handleErrorApi } from "@/lib/utils";

const BANK_OPTIONS = [
  { label: "MB Bank (970422)", value: "970422" },
  { label: "VietinBank (970415)", value: "970415" },
  { label: "Vietcombank (970436)", value: "970436" },
  { label: "BIDV (970418)", value: "970418" },
  { label: "Techcombank (970407)", value: "970407" },
  { label: "ACB (970416)", value: "970416" },
  { label: "VPBank (970432)", value: "970432" },
  { label: "TPBank (970423)", value: "970423" },
  { label: "Sacombank (970403)", value: "970403" },
  { label: "VIB (970441)", value: "970441" },
];

const METHOD_LABELS: Record<string, { label: string; color: string }> = {
  CASH: { label: "Tiền mặt", color: "cyan" },
  VIETQR_BANK_TRANSFER: { label: "Chuyển khoản VietQR", color: "blue" },
  CASSO_DEEPLINK: { label: "Casso Deeplink", color: "geekblue" },
  NONE: { label: "Không có", color: "default" },
};

export default function PaymentConsole({
  role,
}: {
  role: "admin" | "storeowner";
}) {
  const mounted = useHydrated();
  const actionRef = useRef<ActionType>(null);
  const [loading, setLoading] = useState(false);

  // PayKit Lookup state (live Casso Open Platform)
  const [bankBin, setBankBin] = useState("970415");
  const [accountNumber, setAccountNumber] = useState("113366668888");
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupResult, setLookupResult] = useState<string | null>(null);

  // Bank Sync state (Admin)
  const [simulateOrderId, setSimulateOrderId] = useState("");
  const [syncLoading, setSyncLoading] = useState(false);
  const [syncSummary, setSyncSummary] = useState<string | null>(null);

  const fetchData = async (page: number, size: number) => {
    setLoading(true);
    try {
      const apiPage = page - 1;
      const query =
        role === "admin"
          ? await paymentApiRequests.adminList(apiPage, size)
          : await paymentApiRequests.storeOwnerList(apiPage, size);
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
      handleErrorApi({ error });
      return { data: [], success: false, total: 0 };
    } finally {
      setLoading(false);
    }
  };

  const handlePaykitLookup = async () => {
    if (lookupLoading) return;
    setLookupLoading(true);
    setLookupResult(null);
    try {
      const res = await paymentApiRequests.paykitLookup(role, {
        bin: bankBin.trim(),
        accountNumber: accountNumber.trim(),
      });
      const name = res.payload.data?.accountName;
      setLookupResult(name);
      toast.success(`Đã xác minh chủ tài khoản: ${name}`);
    } catch (error) {
      handleErrorApi({ error });
    } finally {
      setLookupLoading(false);
    }
  };

  const handleBankSync = async (useSimulation: boolean) => {
    if (syncLoading) return;
    const parsedId = simulateOrderId.trim()
      ? Number(simulateOrderId.trim())
      : undefined;
    if (useSimulation && (!parsedId || !Number.isInteger(parsedId) || parsedId <= 0)) {
      toast.error("Vui lòng nhập mã đơn hàng hợp lệ để mô phỏng đối soát");
      return;
    }

    setSyncLoading(true);
    setSyncSummary(null);
    try {
      const res = await paymentApiRequests.bankSync(
        useSimulation ? { simulateOrderId: parsedId } : {}
      );
      const summary = res.payload.data?.message || res.payload.message;
      setSyncSummary(summary);
      toast.success(summary);
      if ((res.payload.data?.settledCount ?? 0) > 0) {
        setSimulateOrderId("");
        actionRef.current?.reload();
      }
    } catch (error) {
      handleErrorApi({ error });
    } finally {
      setSyncLoading(false);
    }
  };

  if (!mounted) {
    return null;
  }

  const columns: ProColumns<PaymentRecordType>[] = [
    {
      dataIndex: "index",
      valueType: "indexBorder",
      width: 48,
    },
    {
      title: "Đơn hàng",
      dataIndex: "orderId",
      width: 96,
      render: (_, entity) => (
        <span className="font-bold text-gray-900">#{entity.orderId}</span>
      ),
    },
    {
      title: "Khách hàng",
      dataIndex: "customerName",
      render: (_, entity) => (
        <div className="flex flex-wrap items-center gap-1.5">
          <span>{entity.customerName || "Khách hàng"}</span>
          {entity.guestOrder && <Tag color="purple">Vãng lai</Tag>}
        </div>
      ),
    },
    {
      title: "SĐT",
      dataIndex: "phone",
    },
    ...(role === "admin"
      ? [
          {
            title: "Cửa hàng",
            dataIndex: "laundryShopName",
          } as ProColumns<PaymentRecordType>,
        ]
      : []),
    {
      title: "Phương thức",
      dataIndex: "paymentMethod",
      align: "center",
      render: (_, entity) => {
        const meta = METHOD_LABELS[entity.paymentMethod] ?? {
          label: entity.paymentMethod,
          color: "default",
        };
        return <Tag color={meta.color}>{meta.label}</Tag>;
      },
    },
    {
      title: "Số tiền",
      dataIndex: "amount",
      align: "right",
      render: (_, entity) => (
        <span className="font-semibold text-gray-900">
          {formatCurrency(entity.amount)}
        </span>
      ),
    },
    {
      title: "Trạng thái",
      dataIndex: "status",
      align: "center",
      render: (_, entity) =>
        entity.status === "PAID" ? (
          <Tag color="green">Đã thanh toán</Tag>
        ) : entity.status === "CANCELLED" ? (
          <Tag color="red">Đã hủy</Tag>
        ) : (
          <Tag color="orange">Chờ thanh toán</Tag>
        ),
    },
    {
      title: "Mã GD",
      dataIndex: "externalTransactionId",
      ellipsis: true,
      render: (_, entity) => (
        <span className="text-xs text-gray-600">
          {entity.externalTransactionId || "—"}
        </span>
      ),
    },
    {
      title: "Xác nhận bởi",
      dataIndex: "confirmedBy",
      ellipsis: true,
      render: (_, entity) => (
        <span className="text-xs text-gray-700">
          {entity.confirmedBy || "Hệ thống"}
        </span>
      ),
    },
    {
      title: "Ghi chú",
      dataIndex: "note",
      ellipsis: true,
      render: (_, entity) => (
        <span className="text-xs text-gray-600">{entity.note || "—"}</span>
      ),
    },
    {
      title: "Thời gian",
      dataIndex: "paymentDate",
      render: (_, entity) => (
        <span className="text-xs">{formatDate(entity.paymentDate)}</span>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card
          title={
            <span className="inline-flex items-center gap-2 text-sm sm:text-base font-semibold">
              <Building2 className="h-4 w-4 text-amber-600" />
              Casso Open Platform • Tra cứu tài khoản ngân hàng (PayKit)
            </span>
          }
        >
          <p className="text-xs text-gray-500 mb-3">
            Kiểm tra tên chủ tài khoản ngân hàng qua mạng NAPAS/VietQR trước khi
            cấu hình tài khoản nhận hoặc đối soát.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Ngân hàng (BIN 6 số)
              </label>
              <Select
                className="w-full"
                showSearch
                options={BANK_OPTIONS}
                value={bankBin}
                onChange={(val) => setBankBin(val)}
                optionFilterProp="label"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Số tài khoản (6–19 chữ số)
              </label>
              <Input
                value={accountNumber}
                onChange={(e) => setAccountNumber(e.target.value)}
                placeholder="Nhập số tài khoản"
              />
            </div>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <Button
              type="primary"
              loading={lookupLoading}
              icon={<SearchCheck className="h-4 w-4" />}
              onClick={() => void handlePaykitLookup()}
            >
              Tra cứu PayKit
            </Button>
            {lookupResult && (
              <div className="rounded-lg border border-green-200 bg-green-50 px-3 py-1.5 text-xs sm:text-sm text-green-800">
                Chủ tài khoản: <strong>{lookupResult}</strong>
              </div>
            )}
          </div>
        </Card>

        {role === "admin" && (
          <Card
            title={
              <span className="inline-flex items-center gap-2 text-sm sm:text-base font-semibold">
                <RefreshCw className="h-4 w-4 text-emerald-600" />
                Đối soát & Đồng bộ sao kê (Bank Sync)
              </span>
            }
          >
            <p className="text-xs text-gray-500 mb-3">
              Khớp giao dịch chứa nội dung <code>LAUNDRY&lt;Mã đơn&gt;</code> và
              chốt trạng thái đơn sang <strong>Đã thanh toán</strong>. Nút Sync
              Casso API kết nối qua Casso Open Platform Transactions V3.
            </p>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <Input
                value={simulateOrderId}
                onChange={(e) => setSimulateOrderId(e.target.value)}
                placeholder="Nhập mã đơn chờ thanh toán (VD: 12)"
                className="flex-1"
              />
              <Button
                type="primary"
                loading={syncLoading}
                onClick={() => void handleBankSync(true)}
              >
                Mô phỏng đối soát đơn
              </Button>
              <Button
                loading={syncLoading}
                icon={<RefreshCw className="h-3.5 w-3.5" />}
                onClick={() => void handleBankSync(false)}
              >
                Sync Casso API
              </Button>
            </div>
            <div className="mt-3">
              <Link
                href="/manage/admin/bank-statement"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:underline"
              >
                <Landmark className="h-3.5 w-3.5" />
                Mở màn hình Sao kê ngân hàng V3 chi tiết →
              </Link>
            </div>
            {syncSummary && (
              <div className="mt-3 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs text-blue-800">
                {syncSummary}
              </div>
            )}
          </Card>
        )}
      </div>

      <ProTable<PaymentRecordType>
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
          responsive: true,
          showTotal: (total, range) => (
            <div>
              {range[0]}-{range[1]} trên {total} dòng
            </div>
          ),
        }}
        headerTitle={
          role === "admin"
            ? "Sổ giao dịch thanh toán toàn hệ thống"
            : "Sổ giao dịch thanh toán cửa hàng"
        }
        loading={loading}
      />
    </div>
  );
}
