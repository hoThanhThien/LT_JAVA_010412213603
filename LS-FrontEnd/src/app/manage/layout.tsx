"use client";

import { ConfigProvider, Layout, Menu } from "antd";
import { ArrowLeftToLine, ArrowRightToLine, Home } from "lucide-react";
import viVN from "antd/locale/vi_VN";
import { useState } from "react";
import { SiderAdmin, SiderEmployee, SiderStoreOwner } from "./menuItems";
import { usePathname } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import "@ant-design/v5-patch-for-react-19";
import DropdownAvatar from "../(public)/dropdown-avatar";

const { Content, Sider } = Layout;

export default function ManageLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const rawPathname = usePathname() || "";
  const pathname =
    rawPathname.length > 1 && rawPathname.endsWith("/")
      ? rawPathname.slice(0, -1)
      : rawPathname;

  const menuItems = pathname.startsWith("/manage/admin")
    ? SiderAdmin
    : pathname.startsWith("/manage/storeowner")
      ? SiderStoreOwner
      : SiderEmployee;

  const roleTitle = pathname.startsWith("/manage/admin")
    ? "Quản trị hệ thống"
    : pathname.startsWith("/manage/storeowner")
      ? "Chủ cửa hàng"
      : "Nhân viên";

  return (
    <ConfigProvider locale={viVN}>
      <Layout style={{ minHeight: "100vh" }}>
        <Sider
          theme="light"
          collapsible
          breakpoint="lg"
          collapsedWidth={64}
          collapsed={collapsed}
          onCollapse={(value: boolean) => setCollapsed(value)}
          className="border-r border-gray-200"
        >
          <div className="h-16 flex items-center justify-center px-3 border-b border-gray-100">
            <Link href="/" className="flex items-center gap-2 overflow-hidden">
              {collapsed ? (
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-black text-main font-bold text-sm">
                  H
                </span>
              ) : (
                <div className="rounded-lg bg-black px-2.5 py-1.5">
                  <Image
                    src="/heramo-logo.png"
                    alt="HERAMO"
                    width={110}
                    height={26}
                    className="h-6 w-auto"
                  />
                </div>
              )}
            </Link>
          </div>
          {!collapsed && (
            <div className="px-4 pt-3 pb-1 text-[11px] font-bold uppercase tracking-wider text-gray-400">
              {roleTitle}
            </div>
          )}
          <Menu
            selectedKeys={[pathname]}
            mode="inline"
            items={menuItems}
            className="border-e-0"
          />
        </Sider>
        <Layout>
          <header className="px-4 sm:px-6 flex items-center justify-between h-16 bg-white border-b border-gray-200">
            <div className="flex items-center gap-3">
              <button
                type="button"
                aria-label={collapsed ? "Mở rộng menu" : "Thu gọn menu"}
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-gray-200 text-gray-700 hover:border-gray-400 hover:bg-gray-50 transition-colors"
                onClick={() => setCollapsed((prev) => !prev)}
              >
                {collapsed ? (
                  <ArrowRightToLine className="h-4 w-4" />
                ) : (
                  <ArrowLeftToLine className="h-4 w-4" />
                )}
              </button>
              <span className="hidden sm:inline text-sm font-semibold text-gray-700">
                HERAMO • {roleTitle}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 px-3.5 py-1.5 text-xs sm:text-sm font-medium text-gray-700 hover:border-black hover:text-black transition-colors"
              >
                <Home className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Trang chủ</span>
              </Link>
              <DropdownAvatar />
            </div>
          </header>
          <Content className="p-4 sm:p-6 bg-gray-50/60">{children}</Content>
        </Layout>
      </Layout>
    </ConfigProvider>
  );
}
