import { Suspense } from "react";
import BankStatementView from "@/components/manage/bank-statement-view";

export default function AdminBankStatementPage() {
  return (
    <Suspense
      fallback={
        <div className="p-6 text-sm text-gray-500">
          Đang tải giao diện sao kê ngân hàng...
        </div>
      }
    >
      <BankStatementView />
    </Suspense>
  );
}
