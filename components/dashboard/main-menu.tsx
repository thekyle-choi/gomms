import { Card, CardContent } from "@/components/ui/card"
import { Wrench, Activity, Calendar, TrendingUp } from "lucide-react"
import Link from "next/link"

const menuItems = [
  {
    title: "고장/정비이력 및 통계분석",
    description: "설비별 고장 이력과 정비 내역을 확인하고 통계를 분석합니다",
    icon: Wrench,
    href: "/failure-maintenance",
    color: "bg-blue-500",
    stats: "이번 달 고장 12건",
  },
  {
    title: "운전이력 관리",
    description: "설비의 운전 상태와 이력을 실시간으로 모니터링합니다",
    icon: Activity,
    href: "/operation-history",
    color: "bg-green-500",
    stats: "정상 운전 중 15대",
  },
  {
    title: "계획예방정비 기술정산서",
    description: "정비 계획을 수립하고 기술정산서를 관리합니다",
    icon: Calendar,
    href: "/preventive-maintenance",
    color: "bg-purple-500",
    stats: "예정된 정비 8건",
  },
]

export function MainMenu() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
      {menuItems.map((item) => {
        const IconComponent = item.icon
        return (
          <Link key={item.href} href={item.href}>
            <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
              <CardContent className="p-6">
                <div className="flex items-start space-x-4">
                  <div className={`${item.color} p-3 rounded-lg`}>
                    <IconComponent className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-lg mb-2">{item.title}</h3>
                    <p className="text-gray-600 text-sm mb-3">{item.description}</p>
                    <div className="flex items-center text-sm text-blue-600">
                      <TrendingUp className="w-4 h-4 mr-1" />
                      {item.stats}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>
        )
      })}
    </div>
  )
}
