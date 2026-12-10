"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Be_Vietnam_Pro } from "next/font/google";
import { Modal } from "antd";
import {
  AlertCircle,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  Code2,
  Copy,
  Download,
  Landmark,
  RefreshCw,
  Search,
} from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { toast } from "react-toastify";
import paymentApiRequests from "@/apiRequests/payment";
import { useHydrated } from "@/hooks/use-hydrated";
import { HttpError } from "@/lib/http";
import {
  BankStatementAccountItem,
  BankStatementQueryData,
  BankStatementSyncItemResult,
  BankTransactionItem,
} from "@/schemaValidations/payment.schema";

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ["vietnamese", "latin"],
  weight: ["400", "500", "600", "700"],
});

const PAGE_SIZE = 20;

function getTodayVN(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Ho_Chi_Minh",
  }).format(new Date());
}

function parseIsoDateParts(dateStr: string): [number, number, number] | null {
  const parts = dateStr.split("-");
  if (parts.length !== 3) return null;
  const y = Number(parts[0]);
  const m = Number(parts[1]);
  const d = Number(parts[2]);
  if (!y || !m || !d) return null;
  return [y, m, d];
}

function addDaysIso(dateStr: string, deltaDays: number): string {
  const parts = parseIsoDateParts(dateStr);
  if (!parts) return dateStr;
  const dt = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2] + deltaDays));
  return dt.toISOString().slice(0, 10);
}

function subtractMonthsIso(dateStr: string, months: number): string {
  const parts = parseIsoDateParts(dateStr);
  if (!parts) return dateStr;
  const [y, m, d] = parts;
  const dt = new Date(Date.UTC(y, m - 1 - months, d));
  return dt.toISOString().slice(0, 10);
}

function getMonthRange(today: string, offsetMonths: number): { from: string; to: string } {
  const parts = parseIsoDateParts(today);
  if (!parts) return { from: today, to: today };
  const [y, m] = parts;
  const firstDay = new Date(Date.UTC(y, m - 1 + offsetMonths, 1));
  const from = firstDay.toISOString().slice(0, 10);
  if (offsetMonths === 0) {
    return { from, to: today };
  }
  const lastDay = new Date(Date.UTC(y, m + offsetMonths, 0));
  return { from, to: lastDay.toISOString().slice(0, 10) };
}

function formatDateDdMmYyyy(dateStr?: string | null): string {
  if (!dateStr) return "—";
  const parts = parseIsoDateParts(dateStr.slice(0, 10));
  if (!parts) return dateStr;
  return `${String(parts[2]).padStart(2, "0")}/${String(parts[1]).padStart(2, "0")}/${parts[0]}`;
}

function formatDateTimeVN(
  isoOrDatetime?: string | null,
  fallbackDate?: string | null
): { dateStr: string; timeStr: string } {
  if (isoOrDatetime) {
    const parsed = new Date(isoOrDatetime);
    if (!Number.isNaN(parsed.getTime())) {
      const formatted = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Asia/Ho_Chi_Minh",
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      }).formatToParts(parsed);
      const get = (type: string) =>
        formatted.find((p) => p.type === type)?.value ?? "";
      return {
        dateStr: `${get("day")}/${get("month")}/${get("year")}`,
        timeStr: `${get("hour")}:${get("minute")}:${get("second")}`,
      };
    }
  }
  return {
    dateStr: formatDateDdMmYyyy(fallbackDate),
    timeStr: "",
  };
}

function formatVnd(amount: number): string {
  return `${new Intl.NumberFormat("vi-VN").format(Math.round(amount))} ₫`;
}

function formatSignedVnd(amount: number): string {
  const absFormatted = new Intl.NumberFormat("vi-VN").format(Math.abs(Math.round(amount)));
  if (amount > 0) return `+${absFormatted} ₫`;
  if (amount < 0) return `-${absFormatted} ₫`;
  return `0 ₫`;
}

function getCardQueryKey(acc: BankStatementAccountItem): string {
  return acc.accountNumber ? acc.accountNumber : acc.accountId;
}

function getStatusBadgeMeta(acc: BankStatementAccountItem): {
  label: string;
  className: string;
} {
  if (acc.status === "error") {
    return {
      label: "Lỗi",
      className: "bg-[#FDECEC] text-[#B3261E] border border-[#F5C2C0]",
    };
  }
  if (acc.status === "pending") {
    return {
      label: "Chờ xác thực",
      className: "bg-[#FFF4E0] text-[#7A4800] border border-[#F3D9A4]",
    };
  }
  return {
    label: "Sẵn sàng",
    className: "bg-[#E5F7EA] text-[#008241] border border-[#BCE6CA]",
  };
}

function escapeCsvCell(value: string | number | null | undefined): string {
  const raw = value === null || value === undefined ? "" : String(value);
  return `"${raw.replace(/"/g, '""')}"`;
}

export default function BankStatementView() {
  const hydrated = useHydrated();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const todayVn = useMemo(() => getTodayVN(), []);
  const defaultFrom = useMemo(() => addDaysIso(todayVn, -29), [todayVn]);

  const selectedParam = searchParams.get("account")?.trim() || "";
  const [fromDate, setFromDate] = useState<string>(defaultFrom);
  const [toDate, setToDate] = useState<string>(todayVn);
  const [searchText, setSearchText] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const [data, setData] = useState<BankStatementQueryData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [syncing, setSyncing] = useState<boolean>(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [syncErrors, setSyncErrors] = useState<BankStatementSyncItemResult[]>([]);
  const [cooldownSeconds, setCooldownSeconds] = useState<number>(0);
  const [reloadNonce, setReloadNonce] = useState<number>(0);

  const [mobileDetailsOpen, setMobileDetailsOpen] = useState<boolean>(true);
  const [selectedTx, setSelectedTx] = useState<BankTransactionItem | null>(null);
  const [showRawJson, setShowRawJson] = useState<boolean>(false);

  const abortRef = useRef<AbortController | null>(null);

  // Bộ đếm ngược thời gian chờ (60s theo kết nối)
  useEffect(() => {
    if (cooldownSeconds <= 0) return;
    const timer = setInterval(() => {
      setCooldownSeconds((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldownSeconds]);

  // Xác định tham số gửi API GET (CHỈ đọc DB) từ selectedParam + danh sách đã có
  const queryTarget = useMemo(() => {
    const accounts = data?.allConfiguredAccounts ?? [];
    if (!selectedParam) {
      return { accountId: undefined, accountNumber: undefined };
    }
    if (selectedParam === "all") {
      return { accountId: "all", accountNumber: undefined };
    }
    const matched = accounts.find(
      (acc) =>
        acc.accountNumber === selectedParam ||
        (!acc.accountNumber && acc.accountId === selectedParam)
    );
    if (matched) {
      return {
        accountId: matched.accountId,
        accountNumber: matched.accountNumber || undefined,
      };
    }
    if (selectedParam.startsWith("acct_")) {
      return { accountId: selectedParam, accountNumber: undefined };
    }
    return { accountId: undefined, accountNumber: selectedParam };
  }, [data?.allConfiguredAccounts, selectedParam]);

  useEffect(() => {
    if (!hydrated) return;

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    async function loadFromDb() {
      setLoading(true);
      setFetchError(null);
      try {
        const res = await paymentApiRequests.bankStatement(
          {
            accountId: queryTarget.accountId,
            accountNumber: queryTarget.accountNumber,
            fromDate: fromDate || undefined,
            toDate: toDate || undefined,
          },
          controller.signal
        );
        if (controller.signal.aborted) return;
        const payload = res.payload.data;
        setData(payload);
        setCooldownSeconds(payload.retryAfterSeconds ?? 0);

        if (!selectedParam && payload.allConfiguredAccounts.length > 0) {
          const firstKey = getCardQueryKey(payload.allConfiguredAccounts[0]);
          const nextParams = new URLSearchParams(searchParams.toString());
          nextParams.set("account", firstKey);
          router.replace(`${pathname}?${nextParams.toString()}`, { scroll: false });
        }
      } catch (err) {
        if (controller.signal.aborted) return;
        if (err instanceof DOMException && err.name === "AbortError") return;
        const msg =
          err instanceof HttpError && typeof err.payload?.message === "string"
            ? err.payload.message
            : "Không thể tải dữ liệu sao kê từ hệ thống.";
        setFetchError(msg);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadFromDb();

    return () => {
      controller.abort();
    };
  }, [
    hydrated,
    queryTarget.accountId,
    queryTarget.accountNumber,
    fromDate,
    toDate,
    reloadNonce,
    pathname,
    router,
    searchParams,
    selectedParam,
  ]);

  const allConfiguredAccounts = data?.allConfiguredAccounts ?? [];
  const isAllMode = selectedParam === "all" && allConfiguredAccounts.length >= 2;

  const activeAccount = useMemo<BankStatementAccountItem | null>(() => {
    if (isAllMode || allConfiguredAccounts.length === 0) return null;
    return (
      allConfiguredAccounts.find(
        (acc) =>
          acc.accountNumber === selectedParam ||
          (!acc.accountNumber && acc.accountId === selectedParam)
      ) ?? allConfiguredAccounts[0]
    );
  }, [allConfiguredAccounts, isAllMode, selectedParam]);

  const handleSelectCard = (paramKey: string) => {
    setValidationError(null);
    setSyncErrors([]);
    setSearchText("");
    setCurrentPage(1);
    setFromDate(addDaysIso(getTodayVN(), -29));
    setToDate(getTodayVN());

    const nextParams = new URLSearchParams(searchParams.toString());
    nextParams.set("account", paramKey);
    router.replace(`${pathname}?${nextParams.toString()}`, { scroll: false });
  };

  const handleQuickPreset = (preset: "7d" | "30d" | "thisMonth" | "prevMonth") => {
    setValidationError(null);
    setCurrentPage(1);
    const currentToday = getTodayVN();
    if (preset === "7d") {
      setFromDate(addDaysIso(currentToday, -6));
      setToDate(currentToday);
    } else if (preset === "30d") {
      setFromDate(addDaysIso(currentToday, -29));
      setToDate(currentToday);
    } else if (preset === "thisMonth") {
      const range = getMonthRange(currentToday, 0);
      setFromDate(range.from);
      setToDate(range.to);
    } else {
      const range = getMonthRange(currentToday, -1);
      setFromDate(range.from);
      setToDate(range.to);
    }
  };

  const handleViewAllStored = () => {
    if (!data?.stored.firstDate || !data?.stored.lastDate) return;
    setValidationError(null);
    setCurrentPage(1);
    setFromDate(data.stored.firstDate);
    setToDate(data.stored.lastDate);
  };

  const validateSyncRange = (): string | null => {
    if (!fromDate || !toDate) {
      return "Vui lòng chọn đủ Từ ngày và Đến ngày.";
    }
    if (fromDate > toDate) {
      return "Từ ngày không được lớn hơn Đến ngày.";
    }
    const today = getTodayVN();
    if (toDate > today) {
      return "Đến ngày không được sau ngày hôm nay.";
    }
    const minAllowed = subtractMonthsIso(today, 12);
    if (fromDate < minAllowed) {
      return "Chỉ tra cứu được tối đa 12 tháng gần nhất.";
    }
    return null;
  };

  const handlePullTransactions = async () => {
    if (syncing || cooldownSeconds > 0) return;

    const rangeErr = validateSyncRange();
    if (rangeErr) {
      setValidationError(rangeErr);
      return;
    }

    const syncAccountId = isAllMode ? "all" : activeAccount?.accountId;
    if (!syncAccountId) {
      setValidationError("Chưa có tài khoản để kéo giao dịch.");
      return;
    }

    if (!isAllMode && activeAccount && activeAccount.status !== "ready" && activeAccount.errorMessage) {
      setValidationError(activeAccount.errorMessage);
    } else {
      setValidationError(null);
    }

    setSyncing(true);
    setFetchError(null);
    setSyncErrors([]);

    try {
      const res = await paymentApiRequests.bankStatementSync({
        accountId: syncAccountId,
        fromDate,
        toDate,
      });

      const syncData = res.payload.data;
      const failedItems = syncData.results.filter((r) => !r.ok);
      if (failedItems.length > 0) {
        setSyncErrors(failedItems);
        const maxRetry = failedItems.reduce(
          (max, item) => Math.max(max, item.retryAfterSeconds ?? 0),
          0
        );
        if (maxRetry > 0) {
          setCooldownSeconds(maxRetry);
        }
      }

      const okItems = syncData.results.filter((r) => r.ok);
      if (okItems.length > 0) {
        setCooldownSeconds(60);
        const settledMsg =
          syncData.totalSettledOrders > 0
            ? ` (tự động đối soát ${syncData.totalSettledOrders} đơn hàng)`
            : "";
        toast.success(
          `Đã lưu ${syncData.totalInserted} giao dịch mới, bỏ qua ${syncData.totalSkipped} giao dịch đã có${settledMsg}`
        );
      } else if (failedItems.length > 0) {
        toast.error(failedItems[0].message || "Không thể lấy giao dịch cho kết nối đã chọn");
      }

      setReloadNonce((n) => n + 1);
      router.refresh();
    } catch (err) {
      const errMsg =
        err instanceof HttpError && typeof err.payload?.message === "string"
          ? err.payload.message
          : "Không thể kéo giao dịch từ Casso Open Platform lúc này.";
      setFetchError(errMsg);
      toast.error(errMsg);
    } finally {
      setSyncing(false);
    }
  };

  // Lọc tìm kiếm client-side
  const filteredTransactions = useMemo(() => {
    const rows = data?.transactions ?? [];
    const q = searchText.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((tx) => {
      return (
        (tx.description ?? "").toLowerCase().includes(q) ||
        (tx.reference ?? "").toLowerCase().includes(q) ||
        (tx.counterAccountNumber ?? "").toLowerCase().includes(q) ||
        (tx.counterAccountName ?? "").toLowerCase().includes(q)
      );
    });
  }, [data?.transactions, searchText]);

  const totalPages = Math.max(1, Math.ceil(filteredTransactions.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const pagedTransactions = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredTransactions.slice(start, start + PAGE_SIZE);
  }, [filteredTransactions, safePage]);

  const handleExportCsv = () => {
    if (filteredTransactions.length === 0) {
      toast.info("Không có giao dịch nào để xuất CSV");
      return;
    }

    const headers = [
      "TT",
      "Ngày giao dịch",
      "Thời gian",
      "Số tài khoản",
      "TK đối ứng",
      "Tên đối ứng",
      "Nội dung giao dịch",
      "Mã tham chiếu",
      "Số tiền (VND)",
      "Số dư sau GD (VND)",
    ];

    const lines = filteredTransactions.map((tx, idx) => {
      const dt = formatDateTimeVN(tx.transactionDatetime, tx.transactionDate);
      return [
        idx + 1,
        dt.dateStr,
        dt.timeStr,
        tx.accountNumber,
        tx.counterAccountNumber ?? "",
        tx.counterAccountName ?? "",
        tx.description ?? "",
        tx.reference ?? "",
        tx.amount,
        tx.runningBalance ?? "",
      ]
        .map(escapeCsvCell)
        .join(",");
    });

    const csvContent = "\uFEFF" + [headers.map(escapeCsvCell).join(","), ...lines].join("\r\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const fileLabel = isAllMode
      ? "tat-ca-tai-khoan"
      : activeAccount?.accountNumber || activeAccount?.accountId || "sao-ke";
    link.href = url;
    link.setAttribute("download", `sao-ke-${fileLabel}-${fromDate}-${toDate}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleCopy = async (value: string, label: string) => {
    try {
      await navigator.clipboard.writeText(value);
      toast.success(`Đã sao chép ${label}`);
    } catch {
      toast.error("Không thể sao chép vào clipboard");
    }
  };

  const subtitleLabel = isAllMode
    ? `Tất cả tài khoản · ${formatDateDdMmYyyy(fromDate)} – ${formatDateDdMmYyyy(toDate)}`
    : `${activeAccount?.accountNumber || (activeAccount ? "Chưa có số tài khoản" : "—")} · ${formatDateDdMmYyyy(fromDate)} – ${formatDateDdMmYyyy(toDate)}`;

  const summary = data?.summary;
  const stored = data?.stored;
  const isSingleAccountWithBalance = !isAllMode && !!activeAccount?.accountNumber;

  const prettyRawJson = useMemo(() => {
    if (!selectedTx?.rawJson) return "";
    try {
      return JSON.stringify(JSON.parse(selectedTx.rawJson), null, 2);
    } catch {
      return selectedTx.rawJson;
    }
  }, [selectedTx?.rawJson]);

  if (!hydrated) {
    return null;
  }

  return (
    <div
      className={`${beVietnamPro.className} min-h-full bg-[#F7F7F7] p-3 sm:p-5 text-[rgba(0,0,0,0.86)]`}
    >
      {/* Header gọn */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E5F7EA] text-[#008241]">
            <Landmark className="h-5 w-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-lg sm:text-xl font-bold text-[rgba(0,0,0,0.86)] m-0">
                Sao kê ngân hàng
              </h1>
              <span className="inline-flex items-center rounded-full bg-[#E5F7EA] px-2.5 py-0.5 text-xs font-semibold text-[#008241] border border-[#BCE6CA]">
                Casso Open Platform
              </span>
            </div>
            <p className="text-xs text-[#5F6461] m-0">
              Tra cứu &amp; lưu trữ sao kê tài khoản ngân hàng đã liên kết qua Transactions V3
            </p>
          </div>
        </div>
      </div>

      {data?.configWarning && (
        <div className="mb-4 rounded-xl border border-[#F3D9A4] bg-[#FFF4E0] px-4 py-3 text-xs sm:text-sm text-[#7A4800] flex items-center gap-2">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{data.configWarning}</span>
        </div>
      )}

      {/* Bố cục 3 cột (desktop: Trái 280px | Giữa 1fr | Phải 300px; mobile: Tài khoản -> Chi tiết -> Sao kê) */}
      <div className="grid grid-cols-1 lg:grid-cols-[280px_minmax(0,1fr)_300px] gap-4 items-start">
        {/* Cột 1 (Trái): Tài khoản đã liên kết */}
        <aside className="order-1 rounded-xl bg-white border border-[rgba(0,0,0,0.12)] p-3.5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-bold text-[rgba(0,0,0,0.86)] m-0">
              Tài khoản đã liên kết
            </h2>
            <span className="text-xs text-[#5F6461] tabular-nums">
              {allConfiguredAccounts.length} TK
            </span>
          </div>

          {!loading && allConfiguredAccounts.length === 0 ? (
            <div className="rounded-xl border border-[#F3D9A4] bg-[#FFF4E0] p-3.5 text-xs text-[#7A4800] leading-relaxed">
              Chưa có tài khoản ngân hàng. Liên kết ngân hàng ở{" "}
              <strong>Casso Open Platform › Transactions › Tích hợp › Bước 2</strong> rồi thêm số
              tài khoản vào <code>CASSO_ACCOUNTS</code> và <code>account_id</code> tương ứng vào{" "}
              <code>CASSO_ACCOUNTS_ID</code> trong file <code>.env</code> Backend.
            </div>
          ) : (
            <div className="flex lg:flex-col gap-2.5 overflow-x-auto lg:overflow-x-visible pb-1 lg:pb-0">
              {allConfiguredAccounts.length >= 2 && (
                <button
                  type="button"
                  onClick={() => handleSelectCard("all")}
                  className={`min-w-[220px] lg:min-w-0 w-full text-left rounded-xl p-3 transition-colors cursor-pointer ${
                    isAllMode
                      ? "border-2 border-[#00A85E] bg-[#F4FBF6]"
                      : "border border-[rgba(0,0,0,0.12)] bg-white hover:bg-[#F4FBF6]"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#E5F7EA] text-[#008241]">
                        <Landmark className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-[rgba(0,0,0,0.86)]">
                          Tất cả tài khoản
                        </div>
                        <div className="text-[11px] text-[#5F6461]">
                          Mỗi kết nối tính 1 lượt khi kéo
                        </div>
                      </div>
                    </div>
                    {isAllMode && <Check className="h-4 w-4 shrink-0 text-[#00A85E]" />}
                  </div>
                </button>
              )}

              {allConfiguredAccounts.map((acc) => {
                const key = getCardQueryKey(acc);
                const isSelected = !isAllMode && activeAccount && getCardQueryKey(activeAccount) === key;
                const badge = getStatusBadgeMeta(acc);
                return (
                  <button
                    key={`${acc.accountId}-${acc.accountNumber}`}
                    type="button"
                    onClick={() => handleSelectCard(key)}
                    className={`min-w-[235px] lg:min-w-0 w-full text-left rounded-xl p-3 transition-colors cursor-pointer ${
                      isSelected
                        ? "border-2 border-[#00A85E] bg-[#F4FBF6]"
                        : "border border-[rgba(0,0,0,0.12)] bg-white hover:bg-[#F4FBF6]"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2.5 min-w-0">
                        <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#E5F7EA] text-[#008241]">
                          <Landmark className="h-4 w-4" />
                        </span>
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-[rgba(0,0,0,0.86)] truncate tabular-nums">
                            {acc.accountNumber || "Chưa có số tài khoản"}
                          </div>
                          {acc.accountName && (
                            <div className="text-xs font-medium text-[rgba(0,0,0,0.86)] truncate">
                              {acc.accountName}
                            </div>
                          )}
                          <div className="font-mono text-[11px] text-[#5F6461] truncate">
                            {acc.accountId}
                          </div>
                        </div>
                      </div>
                      {isSelected && <Check className="h-4 w-4 shrink-0 text-[#00A85E]" />}
                    </div>

                    <div className="mt-2.5 flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium ${badge.className}`}
                      >
                        {badge.label}
                      </span>
                      {acc.latestBalance !== null && (
                        <span className="text-xs font-semibold text-[#008241] tabular-nums">
                          {formatVnd(acc.latestBalance)}
                        </span>
                      )}
                    </div>

                    {acc.status === "error" && acc.errorMessage && (
                      <div className="mt-1.5 text-[11px] text-[#B3261E] line-clamp-2">
                        {acc.errorMessage}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </aside>

        {/* Cột 2 (Giữa): Sao kê tài khoản */}
        <section className="order-3 lg:order-2 rounded-xl bg-white border border-[rgba(0,0,0,0.12)] p-4 space-y-4 min-w-0">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-[rgba(0,0,0,0.86)] m-0">
              Sao kê tài khoản
            </h2>
            <p className="text-xs text-[#5F6461] mt-0.5 mb-0 tabular-nums">{subtitleLabel}</p>
          </div>

          {/* Khung lọc ngày + nút Lấy giao dịch */}
          <div className="rounded-xl bg-[#F4FBF6] border border-[#D4EFE0] p-3 space-y-2.5">
            <div className="flex flex-wrap items-end gap-2.5">
              <div className="flex-1 min-w-[140px]">
                <label className="block text-[11px] font-semibold text-[#008241] mb-1">
                  Từ ngày
                </label>
                <input
                  type="date"
                  value={fromDate}
                  onChange={(e) => {
                    setValidationError(null);
                    setCurrentPage(1);
                    setFromDate(e.target.value);
                  }}
                  className="w-full rounded-lg border border-[rgba(0,0,0,0.14)] bg-white px-2.5 py-1.5 text-xs sm:text-sm tabular-nums focus:outline-none focus:border-[#00A85E]"
                />
              </div>

              <div className="flex-1 min-w-[140px]">
                <label className="block text-[11px] font-semibold text-[#008241] mb-1">
                  Đến ngày
                </label>
                <input
                  type="date"
                  value={toDate}
                  onChange={(e) => {
                    setValidationError(null);
                    setCurrentPage(1);
                    setToDate(e.target.value);
                  }}
                  className="w-full rounded-lg border border-[rgba(0,0,0,0.14)] bg-white px-2.5 py-1.5 text-xs sm:text-sm tabular-nums focus:outline-none focus:border-[#00A85E]"
                />
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleQuickPreset("7d")}
                  className="rounded-lg border border-[rgba(0,0,0,0.12)] bg-white px-2.5 py-1.5 text-xs font-medium hover:bg-[#E5F7EA] hover:text-[#008241] transition-colors cursor-pointer"
                >
                  7 ngày
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickPreset("30d")}
                  className="rounded-lg border border-[rgba(0,0,0,0.12)] bg-white px-2.5 py-1.5 text-xs font-medium hover:bg-[#E5F7EA] hover:text-[#008241] transition-colors cursor-pointer"
                >
                  30 ngày
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickPreset("thisMonth")}
                  className="rounded-lg border border-[rgba(0,0,0,0.12)] bg-white px-2.5 py-1.5 text-xs font-medium hover:bg-[#E5F7EA] hover:text-[#008241] transition-colors cursor-pointer"
                >
                  Tháng này
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickPreset("prevMonth")}
                  className="rounded-lg border border-[rgba(0,0,0,0.12)] bg-white px-2.5 py-1.5 text-xs font-medium hover:bg-[#E5F7EA] hover:text-[#008241] transition-colors cursor-pointer"
                >
                  Tháng trước
                </button>
              </div>

              <button
                type="button"
                disabled={syncing || cooldownSeconds > 0 || allConfiguredAccounts.length === 0}
                onClick={() => void handlePullTransactions()}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#00A85E] hover:bg-[#009A54] disabled:opacity-55 disabled:cursor-not-allowed px-4 py-2 text-xs sm:text-sm font-semibold text-white transition-colors cursor-pointer whitespace-nowrap"
              >
                <RefreshCw className={`h-4 w-4 ${syncing ? "animate-spin" : ""}`} />
                {syncing
                  ? "Đang lấy..."
                  : cooldownSeconds > 0
                    ? `Thử lại sau ${cooldownSeconds} giây`
                    : "Lấy giao dịch"}
              </button>
            </div>

            {validationError && (
              <div className="rounded-lg border border-[#F5C2C0] bg-[#FDECEC] px-3 py-2 text-xs text-[#B3261E] flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{validationError}</span>
              </div>
            )}
          </div>

          {fetchError && (
            <div className="rounded-xl border border-[#F5C2C0] bg-[#FDECEC] px-3.5 py-2.5 text-xs sm:text-sm text-[#B3261E] flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{fetchError}</span>
            </div>
          )}

          {syncErrors.length > 0 && (
            <div className="space-y-1.5">
              {syncErrors.map((err) => (
                <div
                  key={err.accountId}
                  className="rounded-xl border border-[#F5C2C0] bg-[#FDECEC] px-3.5 py-2 text-xs text-[#B3261E]"
                >
                  <strong className="font-mono">{err.accountId}:</strong> {err.message}
                </div>
              ))}
            </div>
          )}

          {/* Dải tổng hợp 4 ô */}
          {loading ? (
            <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
              {[0, 1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className="h-20 rounded-xl bg-gray-100 animate-pulse border border-gray-200"
                />
              ))}
            </div>
          ) : (
            <div className="space-y-2">
              <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
                <div className="rounded-xl border border-[rgba(0,0,0,0.12)] bg-white p-3">
                  <div className="text-[11px] font-medium text-[#5F6461]">Số dư đầu kỳ</div>
                  <div className="mt-1 text-sm sm:text-base font-bold text-right tabular-nums">
                    {summary?.openingBalance !== null && summary?.openingBalance !== undefined
                      ? formatVnd(summary.openingBalance)
                      : "—"}
                  </div>
                  {(summary?.openingBalance === null || summary?.openingBalance === undefined) && (
                    <div className="mt-0.5 text-[10px] text-[#5F6461] text-right">
                      {isSingleAccountWithBalance
                        ? "Ngân hàng không trả số dư"
                        : "Chọn một tài khoản"}
                    </div>
                  )}
                </div>

                <div className="rounded-xl border border-[rgba(0,0,0,0.12)] bg-white p-3">
                  <div className="text-[11px] font-medium text-[#5F6461]">Số dư cuối kỳ</div>
                  <div className="mt-1 text-sm sm:text-base font-bold text-right tabular-nums">
                    {summary?.closingBalance !== null && summary?.closingBalance !== undefined
                      ? formatVnd(summary.closingBalance)
                      : "—"}
                  </div>
                  {(summary?.closingBalance === null || summary?.closingBalance === undefined) && (
                    <div className="mt-0.5 text-[10px] text-[#5F6461] text-right">
                      {isSingleAccountWithBalance
                        ? "Ngân hàng không trả số dư"
                        : "Chọn một tài khoản"}
                    </div>
                  )}
                </div>

                <div className="rounded-xl border border-[rgba(0,0,0,0.12)] bg-white p-3">
                  <div className="text-[11px] font-medium text-[#5F6461] tabular-nums">
                    {summary?.creditCount ?? 0} giao dịch ghi có
                  </div>
                  <div className="mt-1 text-sm sm:text-base font-bold text-[#008241] text-right tabular-nums">
                    +{formatVnd(summary?.creditTotal ?? 0)}
                  </div>
                </div>

                <div className="rounded-xl border border-[rgba(0,0,0,0.12)] bg-white p-3">
                  <div className="text-[11px] font-medium text-[#5F6461] tabular-nums">
                    {summary?.debitCount ?? 0} giao dịch ghi nợ
                  </div>
                  <div className="mt-1 text-sm sm:text-base font-bold text-[#B3261E] text-right tabular-nums">
                    -{formatVnd(summary?.debitTotal ?? 0)}
                  </div>
                </div>
              </div>

              {stored && stored.count > 0 && (
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5F6461]">
                  <span className="tabular-nums">
                    Đang xem <strong>{data?.transactions.length ?? 0}</strong> giao dịch trong
                    khoảng đã chọn · đã lưu <strong>{stored.count}</strong> giao dịch (
                    {formatDateDdMmYyyy(stored.firstDate)} → {formatDateDdMmYyyy(stored.lastDate)})
                  </span>
                  {stored.count > (data?.transactions.length ?? 0) && (
                    <button
                      type="button"
                      onClick={handleViewAllStored}
                      className="text-xs font-semibold text-[#008241] hover:underline cursor-pointer"
                    >
                      Xem toàn bộ đã lưu
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Thanh công cụ Danh sách giao dịch */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
            <h3 className="text-sm font-bold text-[rgba(0,0,0,0.86)] m-0">
              Danh sách giao dịch
            </h3>
            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-64">
                <Search className="h-3.5 w-3.5 text-[#5F6461] absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchText}
                  onChange={(e) => {
                    setCurrentPage(1);
                    setSearchText(e.target.value);
                  }}
                  placeholder="Tìm nội dung, mã tham chiếu, đối ứng..."
                  className="w-full rounded-lg border border-[rgba(0,0,0,0.14)] bg-white pl-8 pr-3 py-1.5 text-xs focus:outline-none focus:border-[#00A85E]"
                />
              </div>
              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[rgba(0,0,0,0.14)] bg-white hover:bg-[#F4FBF6] px-3 py-1.5 text-xs font-semibold text-[rgba(0,0,0,0.86)] transition-colors cursor-pointer"
              >
                <Download className="h-3.5 w-3.5 text-[#008241]" />
                Xuất CSV
              </button>
            </div>
          </div>

          {/* Bảng sao kê */}
          {loading ? (
            <div className="space-y-2">
              {[0, 1, 2, 3, 4].map((idx) => (
                <div
                  key={idx}
                  className="h-12 rounded-lg bg-gray-100 animate-pulse border border-gray-200"
                />
              ))}
            </div>
          ) : pagedTransactions.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[rgba(0,0,0,0.16)] bg-[#FAFAFA] py-10 px-4 text-center text-xs sm:text-sm text-[#5F6461]">
              {(stored?.count ?? 0) === 0
                ? "Chưa có giao dịch đã lưu cho khoảng ngày này. Bấm Lấy giao dịch để kéo từ ngân hàng."
                : "Không có giao dịch trong khoảng ngày này."}
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-[rgba(0,0,0,0.12)] max-h-[540px]">
              <table className="w-full border-collapse text-left text-xs sm:text-sm">
                <thead className="sticky top-0 z-10 bg-[#F4FBF6] border-b border-[rgba(0,0,0,0.12)] text-[#008241]">
                  <tr>
                    <th className="py-2.5 px-3 font-semibold w-12">TT</th>
                    <th className="py-2.5 px-3 font-semibold whitespace-nowrap">Thời gian</th>
                    {isAllMode && (
                      <th className="py-2.5 px-3 font-semibold whitespace-nowrap">Tài khoản</th>
                    )}
                    <th className="py-2.5 px-3 font-semibold whitespace-nowrap">
                      Tài khoản đối ứng
                    </th>
                    <th className="py-2.5 px-3 font-semibold min-w-[220px]">
                      Nội dung giao dịch
                    </th>
                    <th className="py-2.5 px-3 font-semibold text-right whitespace-nowrap">
                      Nợ/Có
                    </th>
                    <th className="py-2.5 px-3 font-semibold text-right whitespace-nowrap">
                      Số dư
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[rgba(0,0,0,0.08)] bg-white">
                  {pagedTransactions.map((tx, idx) => {
                    const rowIndex = (safePage - 1) * PAGE_SIZE + idx + 1;
                    const dt = formatDateTimeVN(tx.transactionDatetime, tx.transactionDate);
                    const isCredit = tx.amount > 0;
                    const isDebit = tx.amount < 0;

                    return (
                      <tr
                        key={tx.id}
                        onClick={() => {
                          setShowRawJson(false);
                          setSelectedTx(tx);
                        }}
                        className="hover:bg-[#F4FBF6] transition-colors cursor-pointer align-top"
                      >
                        <td className="py-2.5 px-3 text-[#5F6461] tabular-nums">{rowIndex}</td>
                        <td className="py-2.5 px-3 whitespace-nowrap tabular-nums">
                          <div className="font-medium">{dt.dateStr}</div>
                          {dt.timeStr && (
                            <div className="text-[11px] text-[#5F6461]">{dt.timeStr}</div>
                          )}
                        </td>
                        {isAllMode && (
                          <td className="py-2.5 px-3 whitespace-nowrap font-mono text-xs tabular-nums">
                            {tx.accountNumber}
                          </td>
                        )}
                        <td className="py-2.5 px-3">
                          {tx.counterAccountNumber || tx.counterAccountName ? (
                            <div className="space-y-0.5">
                              <div className="font-mono text-xs tabular-nums">
                                {tx.counterAccountNumber || "—"}
                              </div>
                              {tx.counterAccountName && (
                                <div className="text-[11px] text-[#5F6461]">
                                  {tx.counterAccountName}
                                </div>
                              )}
                            </div>
                          ) : (
                            <span className="text-[#5F6461]">—</span>
                          )}
                        </td>
                        <td className="py-2.5 px-3">
                          <div className="whitespace-pre-wrap break-words text-xs sm:text-sm">
                            {tx.description || "—"}
                          </div>
                          {tx.reference && (
                            <div className="mt-0.5 font-mono text-[11px] text-[#5F6461]">
                              {tx.reference}
                            </div>
                          )}
                        </td>
                        <td
                          className={`py-2.5 px-3 text-right font-semibold whitespace-nowrap tabular-nums ${
                            isCredit
                              ? "text-[#008241]"
                              : isDebit
                                ? "text-[#B3261E]"
                                : "text-[rgba(0,0,0,0.86)]"
                          }`}
                        >
                          {formatSignedVnd(tx.amount)}
                        </td>
                        <td className="py-2.5 px-3 text-right whitespace-nowrap tabular-nums text-xs sm:text-sm">
                          {tx.runningBalance !== null && tx.runningBalance !== undefined
                            ? formatVnd(tx.runningBalance)
                            : "—"}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Phân trang 20 dòng */}
          {filteredTransactions.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-[#5F6461]">
              <span className="tabular-nums">
                Trang {safePage}/{totalPages} ({filteredTransactions.length} dòng)
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="inline-flex items-center gap-1 rounded-lg border border-[rgba(0,0,0,0.14)] bg-white px-2.5 py-1 hover:bg-[#F4FBF6] disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Trước
                </button>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  className="inline-flex items-center gap-1 rounded-lg border border-[rgba(0,0,0,0.14)] bg-white px-2.5 py-1 hover:bg-[#F4FBF6] disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
                >
                  Sau
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </section>

        {/* Cột 3 (Phải): Chi tiết tài khoản */}
        <aside className="order-2 lg:order-3 rounded-xl bg-white border border-[rgba(0,0,0,0.12)] p-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-[rgba(0,0,0,0.86)] m-0">
              Chi tiết tài khoản
            </h2>
            <button
              type="button"
              onClick={() => setMobileDetailsOpen((o) => !o)}
              className="lg:hidden inline-flex items-center gap-1 text-xs font-medium text-[#008241] cursor-pointer"
            >
              {mobileDetailsOpen ? (
                <>
                  Thu gọn <ChevronUp className="h-3.5 w-3.5" />
                </>
              ) : (
                <>
                  Mở rộng <ChevronDown className="h-3.5 w-3.5" />
                </>
              )}
            </button>
          </div>

          <div className={`${mobileDetailsOpen ? "block" : "hidden"} lg:block mt-3 space-y-3.5`}>
            {isAllMode ? (
              <div className="space-y-3 text-xs sm:text-sm">
                <div className="rounded-xl bg-[#F4FBF6] border border-[#D4EFE0] p-3">
                  <div className="text-xs text-[#5F6461]">Chế độ xem</div>
                  <div className="text-base font-bold text-[#008241]">Tất cả tài khoản</div>
                </div>
                <div className="flex justify-between py-1.5 border-b border-[rgba(0,0,0,0.08)]">
                  <span className="text-[#5F6461]">Số tài khoản</span>
                  <span className="font-semibold tabular-nums">
                    {allConfiguredAccounts.length}
                  </span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-[rgba(0,0,0,0.08)]">
                  <span className="text-[#5F6461]">Số kết nối</span>
                  <span className="font-semibold tabular-nums">
                    {data?.totalConnections ?? 0}
                  </span>
                </div>
                <div className="flex justify-between py-1.5">
                  <span className="text-[#5F6461]">Tổng giao dịch đã lưu</span>
                  <span className="font-semibold tabular-nums">{stored?.count ?? 0}</span>
                </div>
              </div>
            ) : activeAccount ? (
              <div className="space-y-3 text-xs sm:text-sm">
                <div>
                  <div className="text-[11px] text-[#5F6461]">Số tài khoản</div>
                  <div className="mt-0.5 flex items-center justify-between gap-2">
                    <span className="text-base font-bold tabular-nums break-all">
                      {activeAccount.accountNumber || "Chưa có số tài khoản"}
                    </span>
                    {activeAccount.accountNumber && (
                      <button
                        type="button"
                        onClick={() =>
                          void handleCopy(activeAccount.accountNumber, "số tài khoản")
                        }
                        className="rounded-md border border-[rgba(0,0,0,0.12)] p-1 text-[#5F6461] hover:text-[#008241] hover:bg-[#F4FBF6] cursor-pointer shrink-0"
                        title="Sao chép số tài khoản"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <div>
                  <div className="text-[11px] text-[#5F6461]">Tên chủ tài khoản</div>
                  <div className="font-semibold text-[rgba(0,0,0,0.86)]">
                    {activeAccount.accountName || "—"}
                  </div>
                </div>

                <div className="rounded-xl bg-[#F4FBF6] border border-[#D4EFE0] p-3">
                  <div className="text-[11px] text-[#5F6461]">Số dư gần nhất</div>
                  {activeAccount.latestBalance !== null ? (
                    <>
                      <div className="mt-0.5 text-lg font-bold text-[#008241] tabular-nums">
                        {formatVnd(activeAccount.latestBalance)}
                      </div>
                      {activeAccount.latestBalanceAt && (
                        <div className="mt-0.5 text-[11px] text-[#5F6461] tabular-nums">
                          cập nhật{" "}
                          {(() => {
                            const dt = formatDateTimeVN(activeAccount.latestBalanceAt);
                            return `${dt.dateStr}${dt.timeStr ? ` ${dt.timeStr}` : ""}`;
                          })()}
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="mt-0.5 text-xs text-[#5F6461]">Chưa có dữ liệu số dư</div>
                  )}
                </div>

                <div className="flex items-center justify-between py-1 border-b border-[rgba(0,0,0,0.08)]">
                  <span className="text-[11px] text-[#5F6461]">Trạng thái kết nối</span>
                  {(() => {
                    const badge = getStatusBadgeMeta(activeAccount);
                    return (
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-medium ${badge.className}`}
                      >
                        {badge.label}
                      </span>
                    );
                  })()}
                </div>

                <div className="space-y-0.5 py-1 border-b border-[rgba(0,0,0,0.08)]">
                  <div className="text-[11px] text-[#5F6461] flex items-center gap-1">
                    <Clock className="h-3 w-3" /> Lần kéo gần nhất
                  </div>
                  {activeAccount.lastSync ? (
                    <div className="text-xs tabular-nums">
                      <div className="font-medium">
                        {(() => {
                          const dt = formatDateTimeVN(activeAccount.lastSync.createdAt);
                          return `${dt.dateStr} ${dt.timeStr}`;
                        })()}
                      </div>
                      <div className="text-[#5F6461]">
                        Khoảng: {formatDateDdMmYyyy(activeAccount.lastSync.fromDate)} –{" "}
                        {formatDateDdMmYyyy(activeAccount.lastSync.toDate)}
                      </div>
                    </div>
                  ) : (
                    <div className="text-xs text-[#5F6461]">Chưa kéo giao dịch</div>
                  )}
                </div>

                <div className="space-y-0.5 py-1 border-b border-[rgba(0,0,0,0.08)]">
                  <div className="text-[11px] text-[#5F6461]">Giao dịch đã lưu</div>
                  <div className="text-xs font-semibold tabular-nums">
                    {activeAccount.stored.count} giao dịch
                  </div>
                  {activeAccount.stored.count > 0 && (
                    <div className="text-[11px] text-[#5F6461] tabular-nums">
                      {formatDateDdMmYyyy(activeAccount.stored.firstDate)} →{" "}
                      {formatDateDdMmYyyy(activeAccount.stored.lastDate)}
                    </div>
                  )}
                </div>

                <div>
                  <div className="text-[11px] text-[#5F6461]">account_id</div>
                  <div className="mt-0.5 flex items-center justify-between gap-2">
                    <span className="font-mono text-xs text-[#5F6461] break-all">
                      {activeAccount.accountId}
                    </span>
                    <button
                      type="button"
                      onClick={() => void handleCopy(activeAccount.accountId, "account_id")}
                      className="rounded-md border border-[rgba(0,0,0,0.12)] p-1 text-[#5F6461] hover:text-[#008241] hover:bg-[#F4FBF6] cursor-pointer shrink-0"
                      title="Sao chép account_id"
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {activeAccount.siblingAccountNumbers.length > 0 && (
                  <div className="rounded-lg bg-[#F7F7F7] p-2.5 text-[11px] text-[#5F6461]">
                    <span className="font-semibold text-[rgba(0,0,0,0.86)]">Cùng kết nối: </span>
                    <span className="font-mono tabular-nums">
                      {activeAccount.siblingAccountNumbers.join(", ")}
                    </span>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-xs text-[#5F6461]">Chưa chọn tài khoản</div>
            )}
          </div>
        </aside>
      </div>

      {/* Modal Chi tiết giao dịch */}
      <Modal
        open={!!selectedTx}
        onCancel={() => {
          setSelectedTx(null);
          setShowRawJson(false);
        }}
        footer={null}
        destroyOnClose={true}
        width={640}
        title={<span className="font-bold text-base">Chi tiết giao dịch</span>}
      >
        {selectedTx && (
          <div className="space-y-3 text-xs sm:text-sm pt-2">
            <div className="rounded-xl bg-[#F4FBF6] border border-[#D4EFE0] p-3 flex items-center justify-between">
              <span className="text-[#5F6461]">Số tiền</span>
              <span
                className={`text-lg font-bold tabular-nums ${
                  selectedTx.amount > 0 ? "text-[#008241]" : "text-[#B3261E]"
                }`}
              >
                {formatSignedVnd(selectedTx.amount)}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="rounded-lg border border-gray-200 p-2.5">
                <div className="text-[11px] text-[#5F6461]">Thời gian</div>
                <div className="font-medium tabular-nums">
                  {(() => {
                    const dt = formatDateTimeVN(
                      selectedTx.transactionDatetime,
                      selectedTx.transactionDate
                    );
                    return `${dt.dateStr} ${dt.timeStr}`;
                  })()}
                </div>
              </div>
              <div className="rounded-lg border border-gray-200 p-2.5">
                <div className="text-[11px] text-[#5F6461]">Số tài khoản</div>
                <div className="font-mono font-medium tabular-nums">
                  {selectedTx.accountNumber}
                </div>
              </div>
              <div className="rounded-lg border border-gray-200 p-2.5">
                <div className="text-[11px] text-[#5F6461]">Mã tham chiếu</div>
                <div className="font-mono">{selectedTx.reference || "—"}</div>
              </div>
              <div className="rounded-lg border border-gray-200 p-2.5">
                <div className="text-[11px] text-[#5F6461]">Số dư sau giao dịch</div>
                <div className="font-semibold tabular-nums">
                  {selectedTx.runningBalance !== null && selectedTx.runningBalance !== undefined
                    ? formatVnd(selectedTx.runningBalance)
                    : "—"}
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-gray-200 p-2.5">
              <div className="text-[11px] text-[#5F6461]">Nội dung giao dịch</div>
              <div className="mt-0.5 whitespace-pre-wrap break-words">
                {selectedTx.description || "—"}
              </div>
            </div>

            <div className="rounded-lg border border-gray-200 p-2.5 space-y-1">
              <div className="text-[11px] text-[#5F6461]">Tài khoản đối ứng</div>
              <div className="text-xs sm:text-sm">
                <span className="font-mono">
                  {selectedTx.counterAccountNumber || "—"}
                </span>
                {selectedTx.counterAccountName && ` · ${selectedTx.counterAccountName}`}
                {selectedTx.counterAccountBankName && ` (${selectedTx.counterAccountBankName})`}
              </div>
            </div>

            {selectedTx.bookingDate && (
              <div className="rounded-lg border border-gray-200 p-2.5">
                <div className="text-[11px] text-[#5F6461]">Ngày hạch toán (bookingDate)</div>
                <div className="font-medium tabular-nums">
                  {formatDateDdMmYyyy(selectedTx.bookingDate)}
                </div>
              </div>
            )}

            <div className="pt-1">
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setShowRawJson((v) => !v)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[rgba(0,0,0,0.14)] px-3 py-1.5 text-xs font-semibold hover:bg-[#F4FBF6] cursor-pointer"
                >
                  <Code2 className="h-3.5 w-3.5 text-[#008241]" />
                  {showRawJson ? "Ẩn dữ liệu gốc" : "Xem dữ liệu gốc"}
                </button>
                {showRawJson && (
                  <button
                    type="button"
                    onClick={() => void handleCopy(prettyRawJson, "dữ liệu JSON gốc")}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[rgba(0,0,0,0.14)] px-3 py-1.5 text-xs font-semibold hover:bg-[#F4FBF6] cursor-pointer"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    Sao chép JSON
                  </button>
                )}
              </div>

              {showRawJson && (
                <pre className="mt-2 max-h-64 overflow-auto rounded-lg bg-[#111827] p-3 text-[11px] text-emerald-200 font-mono">
                  {prettyRawJson}
                </pre>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
