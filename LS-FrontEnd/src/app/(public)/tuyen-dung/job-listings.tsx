"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { MapPin, Clock, Banknote, Mail } from "lucide-react";

interface JobItem {
  id: string;
  title: string;
  href?: string;
  type: string;
  location: string;
  salary: string;
  summary: string;
  requirements: string[];
  benefits: string[];
}

const jobs: JobItem[] = [
  {
    id: "ba",
    title: "BUSINESS ANALYST cum ASSISTANT TO COO (PART-TIME / INTERN)",
    href: "/tuyen-dung/business-analyst-cum-assistant-to-coo-part-time-intern",
    type: "Part-time / Intern",
    location: "Quận Tân Bình, TP. HCM",
    salary: "25.000 - 30.000 VND/giờ + Phụ cấp",
    summary:
      "Hỗ trợ COO trong phân tích dữ liệu kinh doanh, theo dõi KPI vận hành và điều phối các dự án chiến lược.",
    requirements: [],
    benefits: [],
  },
  {
    id: "mkt",
    title: "NHÂN VIÊN MARKETING OPERATION & OOH (INTERN / PART-TIME)",
    type: "Intern / Part-time",
    location: "Quận Tân Bình, TP. HCM",
    salary: "Thỏa thuận + Phụ cấp gửi xe",
    summary:
      "Phối hợp triển khai các chiến dịch truyền thông tại điểm bán (POSM/OOH), sự kiện khai trương chi nhánh mới và tối ưu trải nghiệm khách hàng.",
    requirements: [
      "Sinh viên năm 3, năm 4 hoặc mới tốt nghiệp ngành Marketing, Truyền thông, Quản trị kinh doanh.",
      "Năng động, chủ động, có khả năng phối hợp đa phòng ban và làm việc ngoài hiện trường khi có sự kiện.",
      "Có tư duy hình ảnh, nội dung tốt là một lợi thế.",
    ],
    benefits: [
      "Được đào tạo thực chiến về vận hành Marketing chuỗi bán lẻ dịch vụ 4.0.",
      "Thời gian làm việc linh hoạt theo lịch học.",
      "Cơ hội trở thành nhân viên chính thức sau kỳ thực tập.",
    ],
  },
  {
    id: "sales",
    title: "TƯ VẤN BÁN HÀNG TẠI CỬA HÀNG (Part-time / Intern)",
    type: "Part-time / Full-time",
    location: "Hệ thống 10 chi nhánh TP. HCM",
    salary: "25.000 - 35.000 VND/giờ + Thưởng doanh số",
    summary:
      "Tiếp đón, tư vấn gói dịch vụ giặt ủi/vệ sinh phù hợp cho khách hàng đến cửa hàng và thao tác tiếp nhận đơn trên phần mềm HERAMO.",
    requirements: [
      "Giao tiếp thân thiện, lịch sự, trung thực và cẩn thận.",
      "Sử dụng thành thạo điện thoại thông minh và các thao tác máy tính cơ bản.",
      "Sẵn sàng làm việc theo ca xoay linh hoạt.",
    ],
    benefits: [
      "Thu nhập cạnh tranh kèm thưởng KPI hàng tháng.",
      "Môi trường làm việc trẻ trung, chuyên nghiệp tại các chi nhánh trung tâm TP. HCM.",
      "Được đào tạo kỹ năng chăm sóc khách hàng và kiến thức ngành dịch vụ cao cấp.",
    ],
  },
  {
    id: "telesales",
    title: "NHÂN VIÊN TELESALES (Part-time / Intern)",
    type: "Part-time / Intern",
    location: "Quận Tân Bình, TP. HCM",
    salary: "Lương cứng + Hoa hồng không giới hạn",
    summary:
      "Liên hệ tư vấn, xác nhận lịch giao nhận và chăm sóc khách hàng đặt dịch vụ qua website, ứng dụng và các kênh truyền thông của HERAMO.",
    requirements: [
      "Giọng nói dễ nghe, rõ ràng, có khả năng lắng nghe và thuyết phục khách hàng.",
      "Nhiệt huyết, kiên trì và có tinh thần trách nhiệm với mục tiêu chung.",
      "Ưu tiên ứng viên có kinh nghiệm CSKH hoặc Telesales.",
    ],
    benefits: [
      "Lộ trình đào tạo bài bản về kỹ năng tư vấn dịch vụ.",
      "Chính sách thưởng nóng và hoạt động gắn kết đội ngũ hàng quý.",
      "Giờ làm việc linh hoạt cho sinh viên.",
    ],
  },
];

export default function JobListings() {
  const [selectedJob, setSelectedJob] = useState<JobItem | null>(null);

  return (
    <>
      <div className="flex flex-col divide-y divide-gray-200 mt-10 border-y border-gray-200">
        {jobs.map((job) => (
          <div
            key={job.id}
            className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 py-6"
          >
            <div className="sm:max-w-[70%]">
              {job.href ? (
                <Link
                  href={job.href}
                  className="text-base sm:text-lg font-bold text-gray-900 hover:text-amber-700 hover:underline transition-colors"
                >
                  {job.title}
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => setSelectedJob(job)}
                  className="text-left text-base sm:text-lg font-bold text-gray-900 hover:text-amber-700 hover:underline transition-colors cursor-pointer"
                >
                  {job.title}
                </button>
              )}
              <div className="mt-1.5 flex flex-wrap gap-3 text-xs sm:text-sm text-gray-500">
                <span>{job.type}</span>
                <span>•</span>
                <span>{job.location}</span>
              </div>
            </div>
            <div className="shrink-0">
              {job.href ? (
                <Link
                  href={job.href}
                  className="inline-flex items-center justify-center gap-2 bg-main hover:bg-hover text-black px-7 py-2.5 rounded-[28px] font-bold transition-colors w-full sm:w-auto"
                >
                  Xem chi tiết
                  <Image src="/arrow.svg" alt="Arrow" width={18} height={18} />
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => setSelectedJob(job)}
                  className="inline-flex items-center justify-center gap-2 bg-main hover:bg-hover text-black px-7 py-2.5 rounded-[28px] font-bold cursor-pointer transition-colors w-full sm:w-auto"
                >
                  Xem chi tiết
                  <Image src="/arrow.svg" alt="Arrow" width={18} height={18} />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      <Dialog
        open={Boolean(selectedJob)}
        onOpenChange={(open) => {
          if (!open) setSelectedJob(null);
        }}
      >
        <DialogContent
          className="border-none w-[calc(100vw-1.5rem)] sm:max-w-xl max-h-[85dvh] overflow-y-auto p-6 rounded-2xl"
          aria-describedby={undefined}
        >
          {selectedJob && (
            <div className="space-y-4">
              <DialogTitle className="text-lg sm:text-xl font-bold text-gray-900 pr-10">
                {selectedJob.title}
              </DialogTitle>
              <div className="flex flex-wrap gap-3 text-xs sm:text-sm text-gray-600">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 font-medium text-amber-800">
                  <Clock className="h-3.5 w-3.5" />
                  {selectedJob.type}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-3 py-1 font-medium">
                  <MapPin className="h-3.5 w-3.5" />
                  {selectedJob.location}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-green-50 px-3 py-1 font-medium text-green-700">
                  <Banknote className="h-3.5 w-3.5" />
                  {selectedJob.salary}
                </span>
              </div>
              <p className="text-sm sm:text-base text-gray-700 leading-relaxed">
                {selectedJob.summary}
              </p>
              {selectedJob.requirements.length > 0 && (
                <div>
                  <h4 className="font-bold text-gray-900 mb-1.5">
                    Yêu cầu công việc
                  </h4>
                  <ul className="list-disc pl-5 space-y-1 text-sm text-gray-700">
                    {selectedJob.requirements.map((req) => (
                      <li key={req}>{req}</li>
                    ))}
                  </ul>
                </div>
              )}
              {selectedJob.benefits.length > 0 && (
                <div>
                  <h4 className="font-bold text-gray-900 mb-1.5">Quyền lợi</h4>
                  <ul className="list-disc pl-5 space-y-1 text-sm text-gray-700">
                    {selectedJob.benefits.map((b) => (
                      <li key={b}>{b}</li>
                    ))}
                  </ul>
                </div>
              )}
              <div className="rounded-xl bg-amber-50/80 border border-amber-200 p-3.5 text-sm text-gray-800 flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-amber-700" />
                <span>
                  Gửi CV về{" "}
                  <a
                    href="mailto:hr@heramo.com"
                    className="font-bold text-black underline"
                  >
                    hr@heramo.com
                  </a>{" "}
                  để ứng tuyển.
                </span>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
