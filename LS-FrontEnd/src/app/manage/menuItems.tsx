import type { MenuProps } from "antd";
import {
  CheckCircle2,
  CreditCard,
  Landmark,
  LayoutDashboard,
  Package,
  PhoneCall,
  ScrollText,
  ShieldUser,
  Store,
  UserRound,
  UsersRound,
} from "lucide-react";
import Link from "next/link";

type MenuItem = Required<MenuProps>["items"][number];

export const SiderAdmin: MenuItem[] = [
  {
    key: "/manage/admin",
    label: <Link href="/manage/admin">Tổng quan</Link>,
    icon: <LayoutDashboard className="h-4 w-4" />,
  },
  {
    key: "/manage/admin/storeowner",
    label: <Link href="/manage/admin/storeowner">Cửa hàng trưởng</Link>,
    icon: <ShieldUser className="h-4 w-4" />,
  },
  {
    key: "/manage/admin/store",
    label: <Link href="/manage/admin/store">Cửa hàng</Link>,
    icon: <Store className="h-4 w-4" />,
  },
  {
    key: "/manage/admin/employee",
    label: <Link href="/manage/admin/employee">Nhân viên</Link>,
    icon: <UsersRound className="h-4 w-4" />,
  },
  {
    key: "/manage/admin/customer",
    label: <Link href="/manage/admin/customer">Khách hàng</Link>,
    icon: <UserRound className="h-4 w-4" />,
  },
  {
    key: "/manage/admin/order",
    label: <Link href="/manage/admin/order">Đơn hàng</Link>,
    icon: <Package className="h-4 w-4" />,
  },
  {
    key: "/manage/admin/order_done",
    label: <Link href="/manage/admin/order_done">Đơn hoàn thành</Link>,
    icon: <CheckCircle2 className="h-4 w-4" />,
  },
  {
    key: "/manage/admin/consultation",
    label: <Link href="/manage/admin/consultation">Yêu cầu tư vấn</Link>,
    icon: <PhoneCall className="h-4 w-4" />,
  },
  {
    key: "/manage/admin/payment",
    label: <Link href="/manage/admin/payment">Thanh toán & Casso</Link>,
    icon: <CreditCard className="h-4 w-4" />,
  },
  {
    key: "/manage/admin/bank-statement",
    label: <Link href="/manage/admin/bank-statement">Sao kê ngân hàng</Link>,
    icon: <Landmark className="h-4 w-4" />,
  },
];

export const SiderStoreOwner: MenuItem[] = [
  {
    key: "/manage/storeowner",
    label: <Link href="/manage/storeowner">Cửa hàng</Link>,
    icon: <Store className="h-4 w-4" />,
  },
  {
    key: "/manage/storeowner/employee",
    label: <Link href="/manage/storeowner/employee">Nhân viên</Link>,
    icon: <UsersRound className="h-4 w-4" />,
  },
  {
    key: "/manage/storeowner/order",
    label: <Link href="/manage/storeowner/order">Đơn hàng</Link>,
    icon: <Package className="h-4 w-4" />,
  },
  {
    key: "/manage/storeowner/categories",
    label: <Link href="/manage/storeowner/categories">Dịch vụ</Link>,
    icon: <ScrollText className="h-4 w-4" />,
  },
  {
    key: "/manage/storeowner/consultation",
    label: <Link href="/manage/storeowner/consultation">Yêu cầu tư vấn</Link>,
    icon: <PhoneCall className="h-4 w-4" />,
  },
  {
    key: "/manage/storeowner/payment",
    label: <Link href="/manage/storeowner/payment">Thanh toán & Casso</Link>,
    icon: <CreditCard className="h-4 w-4" />,
  },
];

export const SiderEmployee: MenuItem[] = [
  {
    key: "/manage/employee",
    label: <Link href="/manage/employee">Đơn hàng</Link>,
    icon: <Package className="h-4 w-4" />,
  },
];
