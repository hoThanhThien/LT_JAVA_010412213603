"use client";

import { useEffect, useRef, useState } from "react";
import type { ActionType, ProColumns } from "@ant-design/pro-components";
import { ProTable } from "@ant-design/pro-components";
import { useQuery } from "@tanstack/react-query";
import { OrderListType } from "@/schemaValidations/order.schema";
import orderApiRequests from "@/apiRequests/order";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { useAuthStore } from "@/lib/zustand";
import { useRouter } from "next/navigation";
import { useHydrated } from "@/hooks/use-hydrated";
import { formatCurrency } from "@/lib/utils";
import { Plus, ReceiptText, RefreshCw } from "lucide-react";

export default function CustomerListOrder() {
  const { openPay, setOpenPay, setOpenOrder } = useAuthStore();
  const router = useRouter();

  const mounted = useHydrated();
  const actionRef = useRef<ActionType>(null);
  const [loading, setLoading] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [mobilePage, setMobilePage] = useState(1);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const fetchData = async (page: number, size: number) => {
    setLoading(true);
    try {
      const apiPage = page - 1;
      const query = await orderApiRequests.customerListOrder(apiPage, size);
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

  const mobileOrdersQuery = useQuery({
    queryKey: ["customer-orders-mobile", mobilePage],
    enabled: Boolean(mounted && openPay && isMobile),
    queryFn: async () => {
      const query = await orderApiRequests.customerListOrder(
        mobilePage - 1,
        10
      );
      const res = query.payload;
      return {
        items: res.data?.result ?? [],
        total: res.data?.meta.totalElements ?? 0,
      };
    },
  });

  const mobileOrders = mobileOrdersQuery.data?.items ?? [];
  const mobileTotal = mobileOrdersQuery.data?.total ?? 0;
  const mobileLoading =
    mobileOrdersQuery.isLoading || mobileOrdersQuery.isFetching;

  if (!mounted) {
    return null;
  }

  const columns: ProColumns<OrderListType>[] = [
    {
      title: "Mã đơn",
      dataIndex: "id",
      width: 96,
      copyable: true,
      hideInSearch: true,
      render: (_, entity) => (
        <span className="font-bold text-gray-900">#{entity.id}</span>
      ),
    },
    {
      title: "Cửa hàng",
      dataIndex: "laundryShopName",
      width: 150,
      ellipsis: true,
      hideInSearch: true,
    },
    {
      title: "Dịch vụ",
      width: 180,
      ellipsis: true,
      hideInSearch: true,
      render: (_, entity) => (
        <div className="truncate" title={`${entity.serviceCategoryName} - ${entity.serviceName}`}>
          {entity.serviceCategoryName} - {entity.serviceName}
        </div>
      ),
    },
    {
      title: "Khối lượng",
      dataIndex: "orderVolume",
      width: 105,
      align: "center",
      hideInSearch: true,
      render: (_, entity) => <span>{entity.orderVolume ?? 0} kg</span>,
    },
    {
      title: "Trạng thái đơn",
      dataIndex: "orderStatus",
      width: 130,
      align: "center",
      render: (_, entity) =>
        entity.orderStatus === "DONE" ? (
          <span className="inline-flex rounded-full bg-green-100 px-3 py-0.5 text-xs font-semibold text-green-800">
            Hoàn thành
          </span>
        ) : (
          <span className="inline-flex rounded-full bg-amber-100 px-3 py-0.5 text-xs font-semibold text-amber-800">
            Đang xử lý
          </span>
        ),
    },
    {
      title: "Tổng tiền",
      dataIndex: "totalAmount",
      width: 120,
      hideInSearch: true,
      align: "center",
      render: (_, entity) => (
        <span className="font-bold text-gray-900">
          {formatCurrency(entity.totalAmount)}
        </span>
      ),
    },
    {
      title: "Thanh toán",
      width: 155,
      align: "center",
      render: (_, entity) =>
        entity.paymentStatus === "PAID" ? (
          <span className="inline-flex rounded-full bg-green-100 px-3 py-1 text-xs font-bold text-green-800">
            Đã thanh toán
          </span>
        ) : entity.paymentStatus === "CANCELLED" ? (
          <span className="inline-flex rounded-full bg-red-100 px-3 py-1 text-xs font-bold text-red-700">
            Đã hủy
          </span>
        ) : (
          <div className="flex flex-col items-center gap-1.5">
            <span className="inline-flex rounded-full bg-gray-100 px-2.5 py-0.5 text-[11px] font-medium text-gray-600">
              Chờ thanh toán
            </span>
            <button
              type="button"
              onClick={() => {
                setOpenPay(false);
                router.push(`/thanh-toan?orderId=${entity.id}`);
              }}
              className="rounded-full bg-main hover:bg-hover px-4 py-1.5 text-xs font-bold text-black cursor-pointer transition-colors"
            >
              Thanh toán ngay
            </button>
          </div>
        ),
    },
  ];

  return (
    <Dialog
      open={openPay}
      onOpenChange={(open: boolean) => {
        setOpenPay(open);
        if (!open) {
          setMobilePage(1);
        }
      }}
    >
      <DialogContent
        className="sm:max-w-[650px] md:max-w-[860px] lg:max-w-[1060px] w-[calc(100vw-1.5rem)] max-h-[90dvh] flex flex-col overflow-hidden p-0 rounded-2xl sm:rounded-[24px] border-none"
        aria-describedby={undefined}
      >
        <div className="shrink-0 bg-[#111111] pl-4 pr-14 py-3.5 sm:pl-6 sm:pr-16 sm:py-4 text-white flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-main text-black">
            <ReceiptText className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <DialogTitle className="text-lg sm:text-xl font-bold text-white">
              Đơn hàng & Thanh toán
            </DialogTitle>
            <p className="text-xs text-gray-300">
              Theo dõi tiến trình xử lý đơn và quét mã VietQR để thanh toán
            </p>
          </div>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto p-3 sm:p-5 bg-white">
          {openPay && isMobile && (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-zinc-700">
                  Lịch sử đơn hàng ({mobileTotal})
                </span>
                <button
                  type="button"
                  disabled={mobileLoading}
                  onClick={() => void mobileOrdersQuery.refetch()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 cursor-pointer disabled:opacity-50"
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${mobileLoading ? "animate-spin" : ""}`}
                  />
                  Làm mới
                </button>
              </div>

              {mobileLoading && mobileOrders.length === 0 ? (
                <div className="rounded-xl border border-zinc-200 p-8 text-center text-sm text-zinc-500">
                  Đang tải danh sách đơn hàng...
                </div>
              ) : mobileOrders.length === 0 ? (
                <div className="rounded-xl border border-dashed border-zinc-300 bg-zinc-50/70 p-8 text-center">
                  <p className="text-sm font-medium text-zinc-700">
                    Bạn chưa có đơn hàng nào
                  </p>
                  <p className="mt-1 text-xs text-zinc-500">
                    Nhấn &quot;Đặt dịch vụ mới&quot; bên dưới để tạo đơn đầu tiên.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {mobileOrders.map((entity) => (
                    <div
                      key={entity.id}
                      className="rounded-xl border border-zinc-200 bg-white p-3.5 shadow-xs space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-gray-900">
                          Đơn #{entity.id}
                        </span>
                        {entity.orderStatus === "DONE" ? (
                          <span className="inline-flex rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-semibold text-green-800">
                            Hoàn thành
                          </span>
                        ) : (
                          <span className="inline-flex rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                            Đang xử lý
                          </span>
                        )}
                      </div>

                      <div className="space-y-1 text-xs text-zinc-600">
                        <div>
                          <span className="text-zinc-400">Cửa hàng: </span>
                          <span className="font-medium text-zinc-800">
                            {entity.laundryShopName}
                          </span>
                        </div>
                        <div>
                          <span className="text-zinc-400">Dịch vụ: </span>
                          <span className="font-medium text-zinc-800">
                            {entity.serviceCategoryName} - {entity.serviceName}
                          </span>
                        </div>
                        <div className="flex items-center justify-between pt-1">
                          <span>
                            Khối lượng:{" "}
                            <strong className="text-zinc-800">
                              {entity.orderVolume ?? 0} kg
                            </strong>
                          </span>
                          <span className="text-sm font-bold text-black">
                            {formatCurrency(entity.totalAmount)}
                          </span>
                        </div>
                      </div>

                      <div className="border-t border-zinc-100 pt-2.5 flex items-center justify-between gap-2">
                        {entity.paymentStatus === "PAID" ? (
                          <span className="inline-flex rounded-full bg-green-100 px-3 py-1 text-xs font-bold text-green-800">
                            Đã thanh toán
                          </span>
                        ) : entity.paymentStatus === "CANCELLED" ? (
                          <span className="inline-flex rounded-full bg-red-100 px-3 py-1 text-xs font-bold text-red-700">
                            Đã hủy
                          </span>
                        ) : (
                          <>
                            <span className="inline-flex rounded-full bg-gray-100 px-2.5 py-0.5 text-[11px] font-medium text-gray-600">
                              Chờ thanh toán
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                setOpenPay(false);
                                router.push(`/thanh-toan?orderId=${entity.id}`);
                              }}
                              className="rounded-full bg-main hover:bg-hover px-4 py-1.5 text-xs font-bold text-black cursor-pointer transition-colors"
                            >
                              Thanh toán ngay
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  ))}

                  {mobileTotal > 10 && (
                    <div className="flex items-center justify-between pt-1 text-xs">
                      <button
                        type="button"
                        disabled={mobilePage <= 1 || mobileLoading}
                        onClick={() => setMobilePage((p) => Math.max(1, p - 1))}
                        className="rounded-lg border border-zinc-200 px-3 py-1.5 font-medium text-zinc-700 cursor-pointer disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        Trang trước
                      </button>
                      <span className="text-zinc-500">
                        Trang {mobilePage} / {Math.ceil(mobileTotal / 10)}
                      </span>
                      <button
                        type="button"
                        disabled={mobilePage >= Math.ceil(mobileTotal / 10) || mobileLoading}
                        onClick={() => setMobilePage((p) => p + 1)}
                        className="rounded-lg border border-zinc-200 px-3 py-1.5 font-medium text-zinc-700 cursor-pointer disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        Trang sau
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {openPay && !isMobile && (
            <div className="rounded-xl border border-zinc-200 bg-white p-2 sm:p-3">
              <ProTable<OrderListType>
                columns={columns}
                actionRef={actionRef}
                headerTitle={
                  <span className="text-sm font-semibold text-zinc-700">
                    Lịch sử đơn hàng
                  </span>
                }
                cardProps={false}
                search={false}
                size="middle"
                options={{
                  reload: true,
                  density: false,
                  setting: false,
                }}
                locale={{
                  emptyText: "Bạn chưa có đơn hàng nào",
                }}
                scroll={{ x: 760 }}
                request={async (params) => {
                  return await fetchData(
                    params.current ?? 1,
                    params.pageSize ?? 10
                  );
                }}
                rowKey="id"
                pagination={{
                  defaultPageSize: 10,
                  showSizeChanger: true,
                  hideOnSinglePage: true,
                  responsive: true,
                }}
                loading={loading}
              />
            </div>
          )}
        </div>
        <div className="shrink-0 border-t border-zinc-100 bg-zinc-50/90 px-4 py-3 sm:px-6 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-2.5">
          <button
            type="button"
            onClick={() => {
              setOpenPay(false);
              setOpenOrder(true);
            }}
            className="inline-flex w-full sm:w-auto items-center justify-center gap-1.5 rounded-[28px] bg-main hover:bg-hover px-5 py-2.5 text-sm font-bold text-black cursor-pointer transition-colors"
          >
            <Plus className="h-4 w-4" />
            Đặt dịch vụ mới
          </button>
          <button
            type="button"
            onClick={() => setOpenPay(false)}
            className="w-full sm:w-auto sm:min-w-[110px] cursor-pointer rounded-[28px] border border-zinc-300 bg-white px-5 py-2.5 text-sm font-semibold text-zinc-700 hover:bg-zinc-100 transition-colors"
          >
            Đóng
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
