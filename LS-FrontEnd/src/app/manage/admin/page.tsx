"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card, Col, Row, Statistic, Tag, Table } from "antd";
import {
  CheckCircle2,
  Package,
  PhoneCall,
  ShieldUser,
  Store,
  UserRound,
  UsersRound,
} from "lucide-react";
import storeOwnerApiRequests from "@/apiRequests/storeowner";
import shopApiRequests from "@/apiRequests/shop";
import employeeApiRequests from "@/apiRequests/employee";
import customerApiRequests from "@/apiRequests/customer";
import orderApiRequests from "@/apiRequests/order";
import consultationApiRequests from "@/apiRequests/consultation";
import { OrderListType } from "@/schemaValidations/order.schema";
import { formatCurrency } from "@/lib/utils";

export default function AdminPage() {
  const [loading, setLoading] = useState(true);
  const [counts, setCounts] = useState({
    storeOwners: 0,
    shops: 0,
    employees: 0,
    customers: 0,
    orders: 0,
    ordersDone: 0,
    consultations: 0,
  });
  const [recentOrders, setRecentOrders] = useState<OrderListType[]>([]);

  useEffect(() => {
    let cancelled = false;
    async function loadSummary() {
      setLoading(true);
      try {
        const [soRes, shopRes, empRes, cusRes, ordRes, doneRes, consultRes] =
          await Promise.all([
            storeOwnerApiRequests.admin(0, 1),
            shopApiRequests.admin(0, 1),
            employeeApiRequests.admin(0, 1),
            customerApiRequests.admin(0, 1),
            orderApiRequests.adminOrder(0, 5),
            orderApiRequests.adminOrderDone(0, 1),
            consultationApiRequests.adminList(0, 1),
          ]);
        if (cancelled) return;
        setCounts({
          storeOwners: soRes.payload.data?.meta?.totalElements ?? 0,
          shops: shopRes.payload.data?.meta?.totalElements ?? 0,
          employees: empRes.payload.data?.meta?.totalElements ?? 0,
          customers: cusRes.payload.data?.meta?.totalElements ?? 0,
          orders: ordRes.payload.data?.meta?.totalElements ?? 0,
          ordersDone: doneRes.payload.data?.meta?.totalElements ?? 0,
          consultations: consultRes.payload.data?.meta?.totalElements ?? 0,
        });
        setRecentOrders(ordRes.payload.data?.result ?? []);
      } catch (error) {
        console.error("Failed to load admin overview:", error);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void loadSummary();
    return () => {
      cancelled = true;
    };
  }, []);

  const cards = [
    {
      title: "Cửa hàng trưởng",
      value: counts.storeOwners,
      href: "/manage/admin/storeowner",
      icon: <ShieldUser className="h-5 w-5 text-amber-600" />,
    },
    {
      title: "Cửa hàng",
      value: counts.shops,
      href: "/manage/admin/store",
      icon: <Store className="h-5 w-5 text-blue-600" />,
    },
    {
      title: "Nhân viên",
      value: counts.employees,
      href: "/manage/admin/employee",
      icon: <UsersRound className="h-5 w-5 text-indigo-600" />,
    },
    {
      title: "Khách hàng",
      value: counts.customers,
      href: "/manage/admin/customer",
      icon: <UserRound className="h-5 w-5 text-emerald-600" />,
    },
    {
      title: "Tổng đơn hàng",
      value: counts.orders,
      href: "/manage/admin/order",
      icon: <Package className="h-5 w-5 text-orange-600" />,
    },
    {
      title: "Đơn hoàn thành",
      value: counts.ordersDone,
      href: "/manage/admin/order_done",
      icon: <CheckCircle2 className="h-5 w-5 text-green-600" />,
    },
    {
      title: "Yêu cầu tư vấn",
      value: counts.consultations,
      href: "/manage/admin/consultation",
      icon: <PhoneCall className="h-5 w-5 text-purple-600" />,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
          Tổng quan hệ thống
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Theo dõi nhanh tình hình cửa hàng, nhân sự và đơn hàng trên toàn hệ
          thống HERAMO.
        </p>
      </div>

      <Row gutter={[16, 16]}>
        {cards.map((item) => (
          <Col key={item.href} xs={24} sm={12} lg={8} xl={6}>
            <Link href={item.href} className="block">
              <Card
                hoverable
                loading={loading}
                className="h-full border-gray-200"
              >
                <Statistic
                  title={
                    <span className="flex items-center gap-2 text-gray-600 font-medium">
                      {item.icon}
                      {item.title}
                    </span>
                  }
                  value={item.value}
                />
              </Card>
            </Link>
          </Col>
        ))}
      </Row>

      <Card
        title="Đơn hàng gần đây"
        extra={
          <Link
            href="/manage/admin/order"
            className="text-sm font-medium text-blue-600 hover:underline"
          >
            Xem tất cả
          </Link>
        }
      >
        <Table<OrderListType>
          rowKey="id"
          loading={loading}
          dataSource={recentOrders}
          pagination={false}
          scroll={{ x: "max-content" }}
          columns={[
            {
              title: "Mã đơn",
              dataIndex: "id",
              render: (id) => <span className="font-semibold">#{id}</span>,
            },
            {
              title: "Khách hàng",
              dataIndex: "username",
              render: (username, r) => (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span>{username}</span>
                  {r.guestOrder && <Tag color="purple">Vãng lai</Tag>}
                </div>
              ),
            },
            { title: "Cửa hàng", dataIndex: "laundryShopName" },
            {
              title: "Dịch vụ",
              render: (_, r) => `${r.serviceCategoryName} - ${r.serviceName}`,
            },
            {
              title: "Trạng thái",
              dataIndex: "orderStatus",
              render: (status) => (
                <Tag color={status === "DONE" ? "green" : "gold"}>
                  {status === "DONE" ? "Hoàn thành" : "Đang xử lý"}
                </Tag>
              ),
            },
            {
              title: "Tổng tiền",
              dataIndex: "totalAmount",
              render: (amount) => formatCurrency(amount),
            },
          ]}
        />
      </Card>
    </div>
  );
}
