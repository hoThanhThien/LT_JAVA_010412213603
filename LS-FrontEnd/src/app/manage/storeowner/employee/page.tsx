"use client";

import { useRef, useState } from "react";
import type { ActionType, ProColumns } from "@ant-design/pro-components";
import { ProTable } from "@ant-design/pro-components";
import { EllipsisIcon, Plus } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { EmployeeListType } from "@/schemaValidations/employee.schema";
import employeeApiRequests from "@/apiRequests/employee";
import { EditEmployeeByStoreOwner } from "./edit";
import { Button } from "antd";
import { CreateEmployeeByStoreOwner } from "./create";
import { useHydrated } from "@/hooks/use-hydrated";

export default function StoreOwnerManageEmployee() {
  const mounted = useHydrated();
  const actionRef = useRef<ActionType>(null);
  const [loading, setLoading] = useState(false);

  const [openModalUpdate, setOpenModalUpdate] = useState<boolean>(false);
  const [dataUpdate, setDataUpdate] = useState<EmployeeListType | null>(null);

  const [openModalCreate, setOpenModalCreate] = useState<boolean>(false);

  const refreshTable = () => {
    actionRef.current?.reload();
  };

  // Hàm fetch data riêng để có thể gọi lại khi cần
  const fetchData = async (page: number, size: number) => {
    setLoading(true);
    try {
      const apiPage = page - 1;
      const query = await employeeApiRequests.storeOwner(apiPage, size);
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
      console.error("Failed to fetch employees:", error);
      return { data: [], success: false, total: 0 };
    } finally {
      setLoading(false);
    }
  };

  if (!mounted) {
    return null;
  }

  const columns: ProColumns<EmployeeListType>[] = [
    {
      dataIndex: "index",
      valueType: "indexBorder",
      width: 48,
    },
    {
      title: "Họ tên",
      dataIndex: "username",
    },
    {
      title: "Số điện thoại",
      dataIndex: "phone",
    },
    {
      title: "Email",
      dataIndex: "email",
    },
    {
      title: "Địa chỉ",
      dataIndex: "address",
    },
    // {
    //   title: "Ảnh đại diện",
    //   dataIndex: "avtUser",
    //   align: "center",
    //   render: (_, record) => {
    //     return (
    //       <Avatar className="mx-auto">
    //         <AvatarImage src={record.avtUser} alt="avatar" />
    //         <AvatarFallback>
    //           {record.username.slice(0, 2).toUpperCase() || "NA"}
    //         </AvatarFallback>
    //       </Avatar>
    //     );
    //   },
    // },
    // {
    //   title: "Dịch vụ",
    //   dataIndex: "serviceCategoryName",
    // },
    // {
    //   title: "Cửa hàng",
    //   dataIndex: "laundryShopName",
    // },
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
                <DropdownMenuItem
                  onClick={() => {
                    setDataUpdate(entity);
                    setOpenModalUpdate(true);
                  }}
                  className="cursor-pointer"
                >
                  Chỉnh sửa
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
      <ProTable<EmployeeListType>
        columns={columns}
        actionRef={actionRef}
        cardBordered
        search={false}
        scroll={{ x: "max-content" }}
        request={async (params) => {
          return await fetchData(params.current ?? 1, params.pageSize ?? 10);
        }}
        rowKey="phone"
        pagination={{
          defaultPageSize: 10,
          showSizeChanger: true,
          showTotal: (total, range) => (
            <div>
              {range[0]}-{range[1]} trên {total} dòng
            </div>
          ),
        }}
        headerTitle="Quản lý nhân viên"
        loading={loading}
        toolBarRender={() => [
          <Button
            key="button"
            icon={<Plus />}
            type="primary"
            onClick={() => {
              setOpenModalCreate(true);
            }}
          >
            Thêm
          </Button>,
        ]}
      />
      <EditEmployeeByStoreOwner
        openModalUpdate={openModalUpdate}
        setOpenModalUpdate={setOpenModalUpdate}
        dataUpdate={dataUpdate}
        setDataUpdate={setDataUpdate}
        refreshTable={refreshTable}
      />
      <CreateEmployeeByStoreOwner
        openModalCreate={openModalCreate}
        setOpenModalCreate={setOpenModalCreate}
        refreshTable={refreshTable}
      />
    </>
  );
}
