"use client";

import { formatCurrency, formatDate } from "@/lib/utils";
import { OrderListType } from "@/schemaValidations/order.schema";

import { Descriptions, Drawer, Image, Tag } from "antd";

export const Detail = (props: {
  openViewDetail: boolean;
  setOpenViewDetail: (v: boolean) => void;
  dataViewDetail: OrderListType | null;
  setDataViewDetail: (v: OrderListType | null) => void;
}) => {
  const {
    openViewDetail,
    setOpenViewDetail,
    dataViewDetail,
    setDataViewDetail,
  } = props;

  const formattedImage = dataViewDetail?.imgProduct
    ? dataViewDetail.imgProduct.startsWith("data:image")
      ? dataViewDetail.imgProduct
      : `data:image/png;base64,${dataViewDetail.imgProduct}`
    : "";

  return (
    <>
      <Drawer
        title="Xem chi tiết"
        width="min(640px, 95vw)"
        onClose={() => {
          setOpenViewDetail(false);
          setDataViewDetail(null);
        }}
        open={openViewDetail}
        destroyOnClose={true}
      >
        <div className="overflow-x-auto">
          <Descriptions title="Xem chi tiết" bordered size="small" column={1}>
          <Descriptions.Item label="Tài khoản">
            {dataViewDetail?.phone || dataViewDetail?.email || "Chưa cập nhật"}
          </Descriptions.Item>

          <Descriptions.Item label="Họ và tên đăng ký">
            {dataViewDetail?.username}
          </Descriptions.Item>

          <Descriptions.Item label="Địa chỉ">
            {dataViewDetail?.address || "Chưa cập nhật"}
          </Descriptions.Item>

          <Descriptions.Item label="Ngày tạo đơn">
            {formatDate(dataViewDetail?.createdAt)}
          </Descriptions.Item>

          <Descriptions.Item label="Dịch vụ">
            {dataViewDetail?.serviceCategoryName} -{" "}
            {dataViewDetail?.serviceName}
          </Descriptions.Item>

          <Descriptions.Item label="Khối lượng">
            {dataViewDetail?.orderVolume} kg
          </Descriptions.Item>

          <Descriptions.Item label="Tổng tiền">
            {formatCurrency(dataViewDetail?.totalAmount)}
          </Descriptions.Item>

          <Descriptions.Item label="Trạng thái">
            <Tag
              color={dataViewDetail?.orderStatus === "DONE" ? "green" : "gold"}
            >
              {dataViewDetail?.orderStatus === "DONE"
                ? "Hoàn thành"
                : "Đang xử lý"}
            </Tag>
          </Descriptions.Item>

          <Descriptions.Item label="Ghi chú">
            {dataViewDetail?.instructions}
          </Descriptions.Item>
          <Descriptions.Item label="Hình ảnh">
            {formattedImage !== "" ? (
              <Image
                width={180}
                style={{ maxWidth: "100%", height: "auto" }}
                src={formattedImage}
                alt="Image"
              />
            ) : (
              <span>Không có hình ảnh</span>
            )}
          </Descriptions.Item>
        </Descriptions>
        </div>
      </Drawer>
    </>
  );
};
