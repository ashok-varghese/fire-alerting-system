import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card } from "../ui/card";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { 
  AlertTriangle, 
  LogOut, 
  Menu, 
  X, 
  TrendingUp, 
  CheckCircle2, 
  Clock, 
  Users,
  MapPin,
  Phone,
  AlertCircle,
  Search,
  Filter
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";

// Mock operations removed, using real data from backend

export function AdminDashboard() {
  const navigate = useNavigate();
  const [showMenu, setShowMenu] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [operations, setOperations] = useState<any[]>([]);
  const [selectedOperation, setSelectedOperation] = useState<any | null>(null);
  const [showAssignDialog, setShowAssignDialog] = useState(false);
  const [showDetailsDialog, setShowDetailsDialog] = useState(false);
  const [selectedUnit, setSelectedUnit] = useState("");

  const fetchOperations = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }
    try {
      const res = await fetch("http://localhost:8000/operations", {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        const formatted = data.map((op: any) => ({
          id: op.operation_id,
          user: op.user_name,
          phone: op.user_phone,
          location: op.location,
          type: op.type,
          priority: op.priority,
          status: op.status,
          assignedUnit: op.assigned_unit,
          reportedAt: new Date(op.reported_at).toLocaleString(),
          coordinates: op.coordinates || "Coordinates not provided",
        }));
        setOperations(formatted);
      }
    } catch (err) {
      console.error("Failed to fetch operations", err);
    }
  };

  useEffect(() => {
    fetchOperations();
    // Optional: Set up an interval for polling realtime updates here
    const intervalId = setInterval(fetchOperations, 10000);
    return () => clearInterval(intervalId);
  }, [navigate]);

  // Calculate real-time statistics from operations state
  const stats = [
    {
      label: "New Requests",
      value: operations.filter(op => op.status === "new").length.toString(),
      change: "Awaiting assignment",
      icon: AlertCircle,
      color: "bg-blue-500",
    },
    {
      label: "Total Reporting",
      value: operations.length.toString(),
      change: "All time",
      icon: TrendingUp,
      color: "bg-purple-500",
    },
    {
      label: "Requests Completed",
      value: operations.filter(op => op.status === "completed").length.toString(),
      change: `${operations.length > 0 ? ((operations.filter(op => op.status === "completed").length / operations.length) * 100).toFixed(1) : 0}% success rate`,
      icon: CheckCircle2,
      color: "bg-green-500",
    },
    {
      label: "Work in Progress",
      value: operations.filter(op => op.status === "in-progress").length.toString(),
      change: "Currently active",
      icon: Clock,
      color: "bg-orange-500",
    },
    {
      label: "Assigned Requests",
      value: operations.filter(op => op.status === "assigned").length.toString(),
      change: "Awaiting response",
      icon: Users,
      color: "bg-indigo-500",
    },
  ];

  const handleLogout = () => {
    navigate("/login");
  };

  const handleAssignUnit = (operationId: string) => {
    setSelectedOperation(operations.find(op => op.id === operationId) || null);
    setShowAssignDialog(true);
  };

  const updateOperationStatus = async (operationId: string, updates: any) => {
    const token = localStorage.getItem("token");
    if (!token) return;
    try {
      const res = await fetch(`http://localhost:8000/operations/${operationId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(updates)
      });
      if (res.ok) {
        fetchOperations();
      }
    } catch (err) {
      console.error("Failed to update operation", err);
    }
  };

  const confirmAssignment = () => {
    if (selectedOperation && selectedUnit) {
      updateOperationStatus(selectedOperation.id, {
        status: "assigned",
        assigned_unit: selectedUnit
      });
      setShowAssignDialog(false);
      setSelectedUnit("");
      setSelectedOperation(null);
    }
  };

  const handleStartResponse = (operationId: string) => {
    updateOperationStatus(operationId, { status: "in-progress" });
  };

  const handleMarkComplete = (operationId: string) => {
    updateOperationStatus(operationId, { status: "completed" });
  };

  const handleViewDetails = (operationId: string) => {
    setSelectedOperation(operations.find(op => op.id === operationId) || null);
    setShowDetailsDialog(true);
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "critical":
        return "bg-red-100 text-red-800 border-red-200";
      case "high":
        return "bg-orange-100 text-orange-800 border-orange-200";
      case "medium":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "low":
        return "bg-gray-100 text-gray-800 border-gray-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "new":
        return "bg-blue-100 text-blue-800";
      case "assigned":
        return "bg-indigo-100 text-indigo-800";
      case "in-progress":
        return "bg-orange-100 text-orange-800";
      case "completed":
        return "bg-green-100 text-green-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const filteredOperations = operations.filter((op) => {
    const matchesSearch = 
      op.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      op.user.toLowerCase().includes(searchQuery.toLowerCase()) ||
      op.location.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === "all" || op.status === statusFilter;
    const matchesPriority = priorityFilter === "all" || op.priority === priorityFilter;

    return matchesSearch && matchesStatus && matchesPriority;
  });

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-red-600 rounded-lg">
                <AlertTriangle className="size-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl text-gray-900">Fire Alert System</h1>
                <p className="text-xs text-gray-600">Admin Dashboard</p>
              </div>
            </div>

            <div className="hidden md:flex items-center gap-4">
              <div className="flex items-center gap-2 px-3 py-2 bg-green-50 rounded-lg">
                <div className="size-2 bg-green-500 rounded-full animate-pulse" />
                <span className="text-sm text-green-700">System Online</span>
              </div>
              <Button onClick={handleLogout} variant="outline" className="gap-2">
                <LogOut className="size-5" />
                Logout
              </Button>
            </div>

            <Button
              variant="ghost"
              className="md:hidden"
              onClick={() => setShowMenu(!showMenu)}
            >
              {showMenu ? <X className="size-6" /> : <Menu className="size-6" />}
            </Button>
          </div>

          {showMenu && (
            <div className="md:hidden py-4 space-y-2 border-t border-gray-200">
              <Button onClick={handleLogout} variant="outline" className="w-full justify-start gap-2">
                <LogOut className="size-5" />
                Logout
              </Button>
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
          {stats.map((stat, index) => (
            <Card key={index} className="p-6 border-0 shadow-md hover:shadow-lg transition-shadow">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">{stat.label}</p>
                  <p className="text-3xl text-gray-900 mb-1">{stat.value}</p>
                  <p className="text-xs text-gray-500">{stat.change}</p>
                </div>
                <div className={`p-3 rounded-lg ${stat.color}`}>
                  <stat.icon className="size-6 text-white" />
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* Operations List */}
        <Card className="border-0 shadow-lg">
          <div className="p-6 border-b border-gray-200">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl text-gray-900">Operation List</h2>
                <p className="text-sm text-gray-600 mt-1">
                  Manage all emergency requests and operations
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1 sm:w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-gray-400" />
                  <Input
                    placeholder="Search by ID, user, or location..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9"
                  />
                </div>

                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-full sm:w-40">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="new">New</SelectItem>
                    <SelectItem value="assigned">Assigned</SelectItem>
                    <SelectItem value="in-progress">In Progress</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                  <SelectTrigger className="w-full sm:w-40">
                    <SelectValue placeholder="Priority" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Priority</SelectItem>
                    <SelectItem value="critical">Critical</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="low">Low</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <div className="min-w-full divide-y divide-gray-200">
              {filteredOperations.map((operation) => (
                <div
                  key={operation.id}
                  className="p-6 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                    {/* Left Section - ID and Priority */}
                    <div className="flex items-center gap-3">
                      <div className={`p-3 rounded-lg ${
                        operation.priority === "critical" ? "bg-red-100" :
                        operation.priority === "high" ? "bg-orange-100" :
                        "bg-yellow-100"
                      }`}>
                        <AlertTriangle className={`size-6 ${
                          operation.priority === "critical" ? "text-red-600" :
                          operation.priority === "high" ? "text-orange-600" :
                          "text-yellow-600"
                        }`} />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{operation.id}</p>
                        <p className="text-sm text-gray-500">{operation.reportedAt}</p>
                      </div>
                    </div>

                    {/* Middle Section - Details */}
                    <div className="flex-1 grid sm:grid-cols-2 gap-4">
                      <div>
                        <div className="flex items-center gap-2 text-gray-900 mb-2">
                          <Users className="size-4" />
                          <span className="font-medium">{operation.user}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Phone className="size-3" />
                          <span>{operation.phone}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-600 mt-1">
                          <MapPin className="size-3" />
                          <span>{operation.location}</span>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <div>
                          <span className="text-sm text-gray-600">Type: </span>
                          <span className="text-sm font-medium text-gray-900">{operation.type}</span>
                        </div>
                        <div>
                          <span className="text-sm text-gray-600">Unit: </span>
                          <span className="text-sm font-medium text-gray-900">{operation.assignedUnit}</span>
                        </div>
                        <div className="text-xs text-gray-500">
                          {operation.coordinates}
                        </div>
                      </div>
                    </div>

                    {/* Right Section - Status and Actions */}
                    <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end gap-3">
                      <div className="flex gap-2">
                        <Badge className={getPriorityColor(operation.priority)}>
                          {operation.priority.toUpperCase()}
                        </Badge>
                        <Badge className={getStatusColor(operation.status)}>
                          {operation.status.replace("-", " ").toUpperCase()}
                        </Badge>
                      </div>

                      <div className="flex gap-2">
                        {operation.status === "new" && (
                          <Button size="sm" className="bg-indigo-600 hover:bg-indigo-700" onClick={() => handleAssignUnit(operation.id)}>
                            Assign Unit
                          </Button>
                        )}
                        {operation.status === "assigned" && (
                          <Button size="sm" className="bg-orange-600 hover:bg-orange-700" onClick={() => handleStartResponse(operation.id)}>
                            Start Response
                          </Button>
                        )}
                        {operation.status === "in-progress" && (
                          <Button size="sm" className="bg-green-600 hover:bg-green-700" onClick={() => handleMarkComplete(operation.id)}>
                            Mark Complete
                          </Button>
                        )}
                        <Button size="sm" variant="outline" onClick={() => handleViewDetails(operation.id)}>
                          View Details
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {filteredOperations.length === 0 && (
            <div className="p-12 text-center">
              <div className="inline-flex p-4 bg-gray-100 rounded-full mb-4">
                <Search className="size-8 text-gray-400" />
              </div>
              <p className="text-gray-600">No operations found matching your filters</p>
            </div>
          )}
        </Card>
      </main>

      {/* Assign Unit Dialog */}
      {showAssignDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <Card className="p-8 w-96">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl text-gray-900">Assign Unit</h3>
              <Button variant="ghost" onClick={() => setShowAssignDialog(false)}>
                <X className="size-5" />
              </Button>
            </div>

            <div className="space-y-4">
              <Label htmlFor="unit">Select Unit:</Label>
              <Select value={selectedUnit} onValueChange={setSelectedUnit}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select a unit" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Engine 5">Engine 5</SelectItem>
                  <SelectItem value="Hazmat 2">Hazmat 2</SelectItem>
                  <SelectItem value="Engine 3">Engine 3</SelectItem>
                  <SelectItem value="Engine 7">Engine 7</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="mt-6 flex justify-end">
              <Button size="sm" variant="outline" onClick={() => setShowAssignDialog(false)}>
                Cancel
              </Button>
              <Button size="sm" className="bg-indigo-600 hover:bg-indigo-700" onClick={confirmAssignment}>
                Assign
              </Button>
            </div>
          </Card>
        </div>
      )}

      {/* View Details Dialog */}
      {showDetailsDialog && selectedOperation && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <Card className="p-8 w-96">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl text-gray-900">Operation Details</h3>
              <Button variant="ghost" onClick={() => setShowDetailsDialog(false)}>
                <X className="size-5" />
              </Button>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className={`p-3 rounded-lg ${
                  selectedOperation.priority === "critical" ? "bg-red-100" :
                  selectedOperation.priority === "high" ? "bg-orange-100" :
                  "bg-yellow-100"
                }`}>
                  <AlertTriangle className={`size-6 ${
                    selectedOperation.priority === "critical" ? "text-red-600" :
                    selectedOperation.priority === "high" ? "text-orange-600" :
                    "text-yellow-600"
                  }`} />
                </div>
                <div>
                  <p className="font-medium text-gray-900">{selectedOperation.id}</p>
                  <p className="text-sm text-gray-500">{selectedOperation.reportedAt}</p>
                </div>
              </div>

              <div className="flex-1 grid sm:grid-cols-2 gap-4">
                <div>
                  <div className="flex items-center gap-2 text-gray-900 mb-2">
                    <Users className="size-4" />
                    <span className="font-medium">{selectedOperation.user}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Phone className="size-3" />
                    <span>{selectedOperation.phone}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600 mt-1">
                    <MapPin className="size-3" />
                    <span>{selectedOperation.location}</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <div>
                    <span className="text-sm text-gray-600">Type: </span>
                    <span className="text-sm font-medium text-gray-900">{selectedOperation.type}</span>
                  </div>
                  <div>
                    <span className="text-sm text-gray-600">Unit: </span>
                    <span className="text-sm font-medium text-gray-900">{selectedOperation.assignedUnit}</span>
                  </div>
                  <div className="text-xs text-gray-500">
                    {selectedOperation.coordinates}
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <Button size="sm" variant="outline" onClick={() => setShowDetailsDialog(false)}>
                Close
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}