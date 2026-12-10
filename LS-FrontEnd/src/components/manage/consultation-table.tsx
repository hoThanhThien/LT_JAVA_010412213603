"use client";

import { useRef, useState } from "react";
import type { ActionType, ProColumns } from "@ant-design/pro-components";
import { ProTable } from "@ant-design/pro-components";
import { Tag } from "antd";
import { EllipsisIcon } from "lucide-react";
import { toast } from "react-toastify";
import consultationApiRequests from "@/apiRequests/consultation";
import {
  ConsultationItemType,
  ConsultationStatusType,
} from "@/schemaValidations/consultation.schema";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useHydrated } from "@/hooks/use-hydrated";
import { formatDate, handleErrorApi } from "@/lib/utils";

const STATUS_META: Record<
  ConsultationStatusType,
  { label: string; color: string }
> = {
  PENDING: { label: "Chờ liên hệ", color: "gold" },
  CONTACTED: { label: "Đã liên hệ", color: "blue" },
  COMPLETED: { label: "Hoàn thành", color: "green" },
};

export default function ConsultationManagementTable({
  role,
}: {
  role: "admin" | "storeowner";
}) {
  const mounted = useHydrated();
  const actionRef = useRef<ActionType>(null);
  const [loading, setLoading] = useState(false);

  const fetchData = async (page: number, size: number) => {
    setLoading(true);
    try {
      const apiPage = page - 1;
      const query =
        role === "admin"
          ? await consultationApiRequests.adminList(apiPage, size)
          : await consultationApiRequests.storeOwnerList(apiPage, size);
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

  const handleChangeStatus = async (
    id: number,
    nextStatus: ConsultationStatusType
  ) => {
    setLoading(true);
    try {
      const res =
        role === "admin"
          ? await consultationApiRequests.adminUpdateStatus(id, nextStatus)
          : await consultationApiRequests.storeOwnerUpdateStatus(
              id,
              nextStatus
            );
      toast.success(res.payload.message);
      actionRef.current?.reload();
    } catch (error) {
      handleErrorApi({ error });
    } finally {
      setLoading(false);
    }
  };

  if (!mounted) {
    return null;
  }

  const columns: ProColumns<ConsultationItemType>[] = [
    {
      dataIndex: "index",
      valueType: "indexBorder",
      width: 48,
    },
    {
      title: "Mã YC",
      dataIndex: "id",
      width: 84,
      render: (_, entity) => (
        <span className="font-semibold">#{entity.id}</span>
      ),
    },
    {
      title: "Khách hàng",
      dataIndex: "customerName",
      render: (_, entity) => (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-medium text-gray-900">
            {entity.customerName}
          </span>
          <Tag color={entity.guest ? "purple" : "cyan"}>
            {entity.guest ? "Vãng lai" : "Thành viên"}
          </Tag>
        </div>
      ),
    },
    {
      title: "Số điện thoại",
      dataIndex: "phone",
      copyable: true,
    },
    {
      title: "Ghi chú",
      dataIndex: "note",
      ellipsis: true,
      render: (_, entity) => (
        <span className="text-gray-700">
          {entity.note || "Chưa có ghi chú"}
        </span>
      ),
    },
    {
      title: "Cửa hàng",
      dataIndex: "laundryShopName",
      render: (_, entity) => (
        <span>{entity.laundryShopName || "Tư vấn chung"}</span>
      ),
    },
    {
      title: "Trạng thái",
      dataIndex: "status",
      align: "center",
      render: (_, entity) => {
        const meta = STATUS_META[entity.status] ?? STATUS_META.PENDING;
        return <Tag color={meta.color}>{meta.label}</Tag>;
      },
    },
    {
      title: "Ngày gửi",
      dataIndex: "createdAt",
      render: (_, entity) => <span>{formatDate(entity.createdAt)}</span>,
    },
    {
      title: "Thao tác",
      align: "center",
      hideInSearch: true,
      render: (_, entity) => (
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild>
            <EllipsisIcon className="cursor-pointer mx-auto" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {entity.status !== "CONTACTED" && (
              <DropdownMenuItem
                onClick={() => void handleChangeStatus(entity.id, "CONTACTED")}
                className="cursor-pointer"
              >
                Đánh dấu đã liên hệ
              </DropdownMenuItem>
            )}
            {entity.status !== "COMPLETED" && (
              <DropdownMenuItem
                onClick={() => void handleChangeStatus(entity.id, "COMPLETED")}
                className="cursor-pointer"
              >
                Đánh dấu hoàn thành
              </DropdownMenuItem>
            )}
            {entity.status !== "PENDING" && (
              <DropdownMenuItem
                onClick={() => void handleChangeStatus(entity.id, "PENDING")}
                className="cursor-pointer"
              >
                Chuyển về chờ liên hệ
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];

  return (
    <ProTable<ConsultationItemType>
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
      headerTitle="Yêu cầu đặt dịch vụ & tư vấn"
      loading={loading}
    />
  );
}
