"use client";

import "@ant-design/v5-patch-for-react-19";
import { ConfigProvider } from "antd";
import type { Locale } from "antd/es/locale";
import viVN from "antd/locale/vi_VN";
import { ProConfigProvider, createIntl } from "@ant-design/pro-components";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { ToastContainer } from "react-toastify";
import RefreshToken from "@/components/refresh-token";

const antdViLocale: Locale = {
  ...viVN,
  Empty: {
    ...viVN.Empty,
    description: "Không có dữ liệu",
  },
  Table: {
    ...viVN.Table,
    emptyText: "Không có dữ liệu",
  },
};

const proViIntl = createIntl("vi_VN", {
  moneySymbol: "₫",
  deleteThisLine: "Xóa dòng này",
  copyThisLine: "Sao chép dòng này",
  form: {
    lightFilter: {
      more: "Bộ lọc khác",
      clear: "Xóa lọc",
      confirm: "Xác nhận",
      itemUnit: "mục",
    },
  },
  tableForm: {
    search: "Tìm kiếm",
    reset: "Đặt lại",
    submit: "Gửi đi",
    collapsed: "Mở rộng",
    expand: "Thu gọn",
    inputPlaceholder: "Nhập thông tin",
    selectPlaceholder: "Vui lòng chọn",
  },
  alert: {
    clear: "Bỏ chọn",
    selected: "Đã chọn",
    item: "mục",
  },
  pagination: {
    total: {
      range: "Hiển thị",
      total: "trên tổng",
      item: "mục",
    },
  },
  tableToolBar: {
    leftPin: "Ghim bên trái",
    rightPin: "Ghim bên phải",
    noPin: "Bỏ ghim",
    leftFixedTitle: "Cố định bên trái",
    rightFixedTitle: "Cố định bên phải",
    noFixedTitle: "Không cố định",
    reset: "Đặt lại",
    columnDisplay: "Hiển thị cột",
    columnSetting: "Cài đặt cột",
    fullScreen: "Toàn màn hình",
    exitFullScreen: "Thoát toàn màn hình",
    reload: "Làm mới",
    density: "Mật độ hiển thị",
    densityDefault: "Mặc định",
    densityLarger: "Thoáng",
    densityMiddle: "Trung bình",
    densitySmall: "Gọn",
  },
  stepsForm: {
    next: "Tiếp theo",
    prev: "Quay lại",
    submit: "Hoàn tất",
  },
  loginForm: {
    submitText: "Đăng nhập",
  },
  editableTable: {
    onlyOneLineEditor: "Chỉ có thể chỉnh sửa một dòng cùng lúc",
    action: {
      save: "Lưu",
      cancel: "Hủy",
      delete: "Xóa",
      add: "Thêm một dòng dữ liệu",
    },
  },
  switch: {
    open: "Bật",
    close: "Tắt",
  },
});

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retryOnMount: false,
    },
  },
});

export default function AppProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ConfigProvider locale={antdViLocale}>
      <ProConfigProvider intl={proViIntl}>
        <QueryClientProvider client={queryClient}>
          {children}
          <RefreshToken />
          <ReactQueryDevtools initialIsOpen={false} />
          <ToastContainer position="bottom-left" autoClose={3000} />
        </QueryClientProvider>
      </ProConfigProvider>
    </ConfigProvider>
  );
}
