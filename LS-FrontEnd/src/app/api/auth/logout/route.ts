import authApiRequests from "@/apiRequests/auth";
import { cookies } from "next/headers";
import {
  ACCESS_COOKIE,
  REFRESH_COOKIE,
  clearAuthCookies,
  clearRefreshCache,
  verifyCsrfOrigin,
} from "@/lib/server-auth";

export async function POST(request: Request) {
  const csrfError = verifyCsrfOrigin(request);
  if (csrfError) return csrfError;

  const cookieStore = await cookies();
  const accessToken = cookieStore.get(ACCESS_COOKIE)?.value;
  const refreshToken = cookieStore.get(REFRESH_COOKIE)?.value;
  clearRefreshCache(refreshToken);
  await clearAuthCookies();

  if (!accessToken && !refreshToken) {
    return Response.json({ message: "Đã đăng xuất" });
  }

  if (!accessToken || !refreshToken) {
    return Response.json({ message: "Đã xóa phiên đăng nhập" });
  }

  try {
    const result = await authApiRequests.sLogout({
      accessToken,
      refreshToken,
    });

    return Response.json(result.payload);
  } catch {
    return Response.json(
      {
        message: "Đã đăng xuất khỏi trình duyệt",
      },
      {
        status: 200,
      }
    );
  }
}
