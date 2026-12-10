"use client";

import { Drawer, Layout, Menu } from "antd";
import {
  ArrowLeftToLine,
  ArrowRightToLine,
  Home,
  Menu as MenuIcon,
} from "lucide-react";
import { useState } from "react";
import { SiderAdmin, SiderEmployee, SiderStoreOwner } from "./menuItems";
import { usePathname } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import DropdownAvatar from "../(public)/dropdown-avatar";

const { Content, Sider } = Layout;

export default function ManageLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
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
    <Layout style={{ minHeight: "100vh" }}>
      <Sider
        theme="light"
        collapsible
        trigger={null}
        width={236}
        collapsedWidth={68}
        collapsed={collapsed}
        onCollapse={(value: boolean) => setCollapsed(value)}
        className="hidden lg:block border-r border-gray-200"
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

      <Drawer
        placement="left"
        width={260}
        open={mobileDrawerOpen}
        onClose={() => setMobileDrawerOpen(false)}
        styles={{ body: { padding: 0 } }}
        className="lg:hidden"
        title={
          <Link
            href="/"
            onClick={() => setMobileDrawerOpen(false)}
            className="inline-flex items-center rounded-lg bg-black px-2.5 py-1.5"
          >
            <Image
              src="/heramo-logo.png"
              alt="HERAMO"
              width={100}
              height={24}
              className="h-5 w-auto"
            />
          </Link>
        }
      >
        <div className="px-4 pt-3 pb-1 text-[11px] font-bold uppercase tracking-wider text-gray-400">
          {roleTitle}
        </div>
        <Menu
          selectedKeys={[pathname]}
          mode="inline"
          items={menuItems}
          onClick={() => setMobileDrawerOpen(false)}
          className="border-e-0"
        />
      </Drawer>

      <Layout className="min-w-0 overflow-x-hidden">
        <header className="px-3 sm:px-6 flex items-center justify-between h-14 sm:h-16 bg-white border-b border-gray-200 gap-2">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <button
              type="button"
              aria-label="Mở menu điều hướng"
              className="lg:hidden inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-gray-200 text-gray-700 hover:border-gray-400 hover:bg-gray-50 transition-colors"
              onClick={() => setMobileDrawerOpen(true)}
            >
              <MenuIcon className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label={collapsed ? "Mở rộng menu" : "Thu gọn menu"}
              className="hidden lg:inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-gray-200 text-gray-700 hover:border-gray-400 hover:bg-gray-50 transition-colors"
              onClick={() => setCollapsed((prev) => !prev)}
            >
              {collapsed ? (
                <ArrowRightToLine className="h-4 w-4" />
              ) : (
                <ArrowLeftToLine className="h-4 w-4" />
              )}
            </button>
            <span className="text-xs sm:text-sm font-semibold text-gray-700 truncate">
              HERAMO • {roleTitle}
            </span>
          </div>
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 px-2.5 sm:px-3.5 py-1.5 text-xs sm:text-sm font-medium text-gray-700 hover:border-black hover:text-black transition-colors"
            >
              <Home className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Trang chủ</span>
            </Link>
            <DropdownAvatar />
          </div>
        </header>
        <Content className="p-3 sm:p-5 lg:p-6 bg-gray-50/60 min-w-0 overflow-x-hidden">
          {children}
        </Content>
      </Layout>
    </Layout>
  );
}
