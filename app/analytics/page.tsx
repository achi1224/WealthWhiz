"use client"

import { useState } from "react"
import { BarChart3, PieChart, TrendingUp, Calendar } from 'lucide-react'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

const categoryData = [
  { category: "Food", amount: 245.50, percentage: 45, color: "bg-emerald-500" },
  { category: "Transport", amount: 89.25, percentage: 16, color: "bg-blue-500" },
  { category: "Education", amount: 156.75, percentage: 29, color: "bg-purple-500" },
  { category: "Entertainment", amount: 54.30, percentage: 10, color: "bg-orange-500" },
]

const monthlyData = [
  { month: "Jan", budget: 600, actual: 545 },
  { month: "Feb", budget: 600, actual: 678 },
  { month: "Mar", budget: 600, actual: 523 },
  { month: "Apr", budget: 600, actual: 612 },
]

export default function AnalyticsPage() {
  const [timeRange, setTimeRange] = useState("monthly")

  return (
    <div className="flex flex-col min-h-screen">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="flex h-14 items-center gap-4 px-4 lg:px-6">
          <SidebarTrigger />
          <div className="flex-1">
            <h1 className="text-lg font-semibold">Analytics</h1>
          </div>
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="weekly">Weekly</SelectItem>
              <SelectItem value="monthly">Monthly</SelectItem>
              <SelectItem value="yearly">Yearly</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 space-y-6 p-4 lg:p-6">
        {/* Overview Cards */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Average Daily Spending</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">$18.45</div>
              <p className="text-xs text-muted-foreground">
                <span className="text-emerald-600">-5.2%</span> from last month
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Top Category</CardTitle>
              <PieChart className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">Food</div>
              <p className="text-xs text-muted-foreground">
                45% of total spending
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Budget Efficiency</CardTitle>
              <BarChart3 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-emerald-600">92%</div>
              <p className="text-xs text-muted-foreground">
                Staying within budget
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Charts Row */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Spending Trends Chart */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Spending Trends
              </CardTitle>
              <CardDescription>Your spending patterns over time</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[300px] flex items-center justify-center border-2 border-dashed border-muted-foreground/25 rounded-lg">
                <div className="text-center">
                  <BarChart3 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-lg font-medium text-muted-foreground">Spending Trends Chart</p>
                  <p className="text-sm text-muted-foreground">Interactive chart will be displayed here</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Category Breakdown */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <PieChart className="h-5 w-5" />
                Category Breakdown
              </CardTitle>
              <CardDescription>Where your money goes</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {categoryData.map((item) => (
                  <div key={item.category} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className={`h-3 w-3 rounded-full ${item.color}`} />
                        <span className="text-sm font-medium">{item.category}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-sm font-medium">${item.amount}</span>
                        <Badge variant="secondary" className="ml-2 text-xs">
                          {item.percentage}%
                        </Badge>
                      </div>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full ${item.color}`}
                        style={{ width: `${item.percentage}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Budget vs Actual Comparison */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Budget vs Actual Comparison
            </CardTitle>
            <CardDescription>Track how well you're sticking to your budget</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {monthlyData.map((month) => (
                <div key={month.month} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">{month.month}</span>
                    <div className="flex items-center gap-4 text-sm">
                      <span className="text-muted-foreground">
                        Budget: <span className="font-medium">${month.budget}</span>
                      </span>
                      <span className={month.actual > month.budget ? "text-red-600" : "text-emerald-600"}>
                        Actual: <span className="font-medium">${month.actual}</span>
                      </span>
                    </div>
                  </div>
                  <div className="relative">
                    <div className="w-full bg-muted rounded-full h-4">
                      <div 
                        className="h-4 rounded-full bg-blue-200 dark:bg-blue-900"
                        style={{ width: "100%" }}
                      />
                      <div 
                        className={`absolute top-0 h-4 rounded-full ${
                          month.actual > month.budget ? "bg-red-500" : "bg-emerald-500"
                        }`}
                        style={{ width: `${Math.min((month.actual / month.budget) * 100, 100)}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Insights Card */}
        <Card>
          <CardHeader>
            <CardTitle>💡 Smart Insights</CardTitle>
            <CardDescription>AI-powered spending insights and recommendations</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="p-4 border-l-4 border-l-emerald-500 bg-emerald-50 dark:bg-emerald-950 rounded">
                <p className="text-sm font-medium text-emerald-800 dark:text-emerald-200">
                  Great job! You've reduced your food spending by 12% this month.
                </p>
              </div>
              <div className="p-4 border-l-4 border-l-orange-500 bg-orange-50 dark:bg-orange-950 rounded">
                <p className="text-sm font-medium text-orange-800 dark:text-orange-200">
                  Consider setting a stricter budget for entertainment - you're 25% over this month.
                </p>
              </div>
              <div className="p-4 border-l-4 border-l-blue-500 bg-blue-50 dark:bg-blue-950 rounded">
                <p className="text-sm font-medium text-blue-800 dark:text-blue-200">
                  Your transport costs are consistent. Consider a monthly pass to save more.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
