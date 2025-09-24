import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { AlertTriangle, CheckCircle, Clock } from "lucide-react"
import { mockAlerts } from "@/lib/mock-data"

export function RecentAlerts() {
  const getAlertIcon = (type: string, priority: string) => {
    if (priority === "high") return <AlertTriangle className="w-4 h-4 text-red-500" />
    if (type === "maintenance") return <CheckCircle className="w-4 h-4 text-green-500" />
    return <Clock className="w-4 h-4 text-yellow-500" />
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "bg-red-100 text-red-800"
      case "medium":
        return "bg-yellow-100 text-yellow-800"
      case "low":
        return "bg-green-100 text-green-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <AlertTriangle className="w-5 h-5" />
          <span>최근 알림</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {mockAlerts.slice(0, 5).map((alert) => (
            <div key={alert.id} className="flex items-start space-x-3 p-3 rounded-lg hover:bg-gray-50">
              {getAlertIcon(alert.type, alert.priority)}
              <div className="flex-1">
                <div className="flex items-center justify-between mb-1">
                  <h4 className="font-medium text-sm">{alert.title}</h4>
                  <Badge className={getPriorityColor(alert.priority)}>{alert.priority}</Badge>
                </div>
                <p className="text-gray-600 text-xs mb-2">{alert.message}</p>
                <span className="text-gray-400 text-xs">{alert.timestamp.toLocaleString("ko-KR")}</span>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
