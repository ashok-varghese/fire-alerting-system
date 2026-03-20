import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card } from "../ui/card";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import { Switch } from "../ui/switch";
import { Label } from "../ui/label";
import {
  ArrowLeft,
  Bell,
  AlertTriangle,
  Info,
  CheckCircle2,
  Trash2,
  Settings,
} from "lucide-react";
import { toast } from "sonner";

type NotificationType = "alert" | "info" | "success" | "warning";

interface Notification {
  id: number;
  type: NotificationType;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
}

export function NotificationsPage() {
  const navigate = useNavigate();
  const [showSettings, setShowSettings] = useState(false);
  const [settings, setSettings] = useState({
    emailNotifications: true,
    pushNotifications: true,
    emergencyAlerts: true,
    departmentUpdates: true,
    systemUpdates: false,
  });
  const [notifications, setNotifications] = useState<Notification[]>([
    {
      id: 1,
      type: "alert",
      title: "Fire Safety Drill",
      message: "Scheduled fire safety drill on Feb 15, 2026 at 10:00 AM",
      timestamp: "2 hours ago",
      read: false,
    },
    {
      id: 2,
      type: "warning",
      title: "Weather Alert",
      message: "High fire risk due to dry conditions. Please be cautious.",
      timestamp: "1 day ago",
      read: false,
    },
    {
      id: 3,
      type: "info",
      title: "System Maintenance",
      message:
        "Our system will undergo maintenance on Feb 12, 2026 from 2-4 AM",
      timestamp: "3 days ago",
      read: false,
    },
    {
      id: 4,
      type: "success",
      title: "Emergency Report Resolved",
      message:
        "Your emergency report from Feb 10 has been successfully resolved.",
      timestamp: "5 days ago",
      read: true,
    },
    {
      id: 5,
      type: "info",
      title: "New Safety Guidelines",
      message:
        "Updated fire safety guidelines are now available in your dashboard.",
      timestamp: "1 week ago",
      read: true,
    },
  ]);

  const getNotificationIcon = (type: NotificationType) => {
    switch (type) {
      case "alert":
        return <Bell className="size-5 text-red-600" />;
      case "warning":
        return <AlertTriangle className="size-5 text-amber-600" />;
      case "success":
        return <CheckCircle2 className="size-5 text-green-600" />;
      case "info":
      default:
        return <Info className="size-5 text-blue-600" />;
    }
  };

  const getNotificationStyle = (type: NotificationType) => {
    switch (type) {
      case "alert":
        return "bg-red-50 border-red-500";
      case "warning":
        return "bg-amber-50 border-amber-500";
      case "success":
        return "bg-green-50 border-green-500";
      case "info":
      default:
        return "bg-blue-50 border-blue-500";
    }
  };

  const markAsRead = (id: number) => {
    setNotifications(
      notifications.map((notif) =>
        notif.id === id ? { ...notif, read: true } : notif
      )
    );
  };

  const markAllAsRead = () => {
    setNotifications(notifications.map((notif) => ({ ...notif, read: true })));
    toast.success("All notifications marked as read");
  };

  const deleteNotification = (id: number) => {
    setNotifications(notifications.filter((notif) => notif.id !== id));
    toast.success("Notification deleted");
  };

  const clearAll = () => {
    setNotifications([]);
    toast.success("All notifications cleared");
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 to-orange-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Button
              onClick={() => navigate("/user/dashboard")}
              variant="ghost"
              className="gap-2"
            >
              <ArrowLeft className="size-5" />
              Back to Dashboard
            </Button>
            <div className="flex items-center gap-2">
              <h1 className="text-xl text-gray-900">Notifications</h1>
              {unreadCount > 0 && (
                <Badge className="bg-red-600 text-white">{unreadCount}</Badge>
              )}
            </div>
            <Button
              onClick={() => setShowSettings(!showSettings)}
              variant="ghost"
              className="gap-2"
            >
              <Settings className="size-5" />
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-6">
          {/* Settings Card */}
          {showSettings && (
            <Card className="p-6 border-0 shadow-lg">
              <h3 className="text-xl text-gray-900 mb-6">
                Notification Settings
              </h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="email">Email Notifications</Label>
                    <p className="text-sm text-gray-600">
                      Receive notifications via email
                    </p>
                  </div>
                  <Switch
                    id="email"
                    checked={settings.emailNotifications}
                    onCheckedChange={(checked) =>
                      setSettings({ ...settings, emailNotifications: checked })
                    }
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="push">Push Notifications</Label>
                    <p className="text-sm text-gray-600">
                      Receive push notifications in browser
                    </p>
                  </div>
                  <Switch
                    id="push"
                    checked={settings.pushNotifications}
                    onCheckedChange={(checked) =>
                      setSettings({ ...settings, pushNotifications: checked })
                    }
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="emergency">Emergency Alerts</Label>
                    <p className="text-sm text-gray-600">
                      Critical alerts about fire emergencies
                    </p>
                  </div>
                  <Switch
                    id="emergency"
                    checked={settings.emergencyAlerts}
                    onCheckedChange={(checked) =>
                      setSettings({ ...settings, emergencyAlerts: checked })
                    }
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="department">Department Updates</Label>
                    <p className="text-sm text-gray-600">
                      News and updates from fire department
                    </p>
                  </div>
                  <Switch
                    id="department"
                    checked={settings.departmentUpdates}
                    onCheckedChange={(checked) =>
                      setSettings({ ...settings, departmentUpdates: checked })
                    }
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="system">System Updates</Label>
                    <p className="text-sm text-gray-600">
                      Updates about system maintenance
                    </p>
                  </div>
                  <Switch
                    id="system"
                    checked={settings.systemUpdates}
                    onCheckedChange={(checked) =>
                      setSettings({ ...settings, systemUpdates: checked })
                    }
                  />
                </div>
              </div>
            </Card>
          )}

          {/* Actions Bar */}
          {notifications.length > 0 && (
            <Card className="p-4 border-0 shadow-lg">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="text-gray-600">
                  {unreadCount > 0 ? (
                    <span>
                      {unreadCount} unread notification
                      {unreadCount !== 1 ? "s" : ""}
                    </span>
                  ) : (
                    <span>No unread notifications</span>
                  )}
                </div>
                <div className="flex gap-2">
                  {unreadCount > 0 && (
                    <Button
                      onClick={markAllAsRead}
                      variant="outline"
                      size="sm"
                    >
                      Mark All as Read
                    </Button>
                  )}
                  <Button onClick={clearAll} variant="outline" size="sm">
                    Clear All
                  </Button>
                </div>
              </div>
            </Card>
          )}

          {/* Notifications List */}
          {notifications.length === 0 ? (
            <Card className="p-12 border-0 shadow-lg text-center">
              <div className="inline-flex p-6 bg-gray-100 rounded-full mb-4">
                <Bell className="size-12 text-gray-400" />
              </div>
              <h3 className="text-xl text-gray-900 mb-2">No Notifications</h3>
              <p className="text-gray-600">
                You're all caught up! New notifications will appear here.
              </p>
            </Card>
          ) : (
            <div className="space-y-3">
              {notifications.map((notification) => (
                <Card
                  key={notification.id}
                  className={`p-5 border-0 shadow-md transition-all hover:shadow-lg ${
                    !notification.read ? "ring-2 ring-red-200" : ""
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div
                      className={`p-3 rounded-lg border-l-4 flex-shrink-0 ${getNotificationStyle(
                        notification.type
                      )}`}
                    >
                      {getNotificationIcon(notification.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-4 mb-2">
                        <div className="flex-1">
                          <h4 className="font-medium text-gray-900 flex items-center gap-2">
                            {notification.title}
                            {!notification.read && (
                              <Badge className="bg-red-600 text-white text-xs">
                                New
                              </Badge>
                            )}
                          </h4>
                        </div>
                      </div>
                      <p className="text-gray-700 mb-2">
                        {notification.message}
                      </p>
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-sm text-gray-500">
                          {notification.timestamp}
                        </span>
                        <div className="flex gap-2">
                          {!notification.read && (
                            <Button
                              onClick={() => markAsRead(notification.id)}
                              variant="ghost"
                              size="sm"
                              className="text-xs"
                            >
                              Mark as Read
                            </Button>
                          )}
                          <Button
                            onClick={() => deleteNotification(notification.id)}
                            variant="ghost"
                            size="sm"
                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="size-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
