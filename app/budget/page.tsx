"use client"

import { useState } from "react"
import { Target, Plus, TrendingUp, PiggyBank, DollarSign } from 'lucide-react'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"

const budgetCategories = [
  { category: "Food", budget: 300, spent: 245.50, color: "emerald" },
  { category: "Transport", budget: 100, spent: 89.25, color: "blue" },
  { category: "Education", budget: 200, spent: 156.75, color: "purple" },
  { category: "Entertainment", budget: 80, spent: 54.30, color: "orange" },
]

const savingsGoals = [
  { 
    id: 1, 
    name: "Emergency Fund", 
    target: 1000, 
    current: 650, 
    deadline: "Dec 2024",
    color: "emerald"
  },
  { 
    id: 2, 
    name: "New Laptop", 
    target: 800, 
    current: 320, 
    deadline: "Mar 2024",
    color: "blue"
  },
  { 
    id: 3, 
    name: "Summer Trip", 
    target: 1200, 
    current: 890, 
    deadline: "Jun 2024",
    color: "purple"
  },
]

export default function BudgetPage() {
  const [showBudgetForm, setShowBudgetForm] = useState(false)
  const [showGoalForm, setShowGoalForm] = useState(false)

  const totalBudget = budgetCategories.reduce((sum, cat) => sum + cat.budget, 0)
  const totalSpent = budgetCategories.reduce((sum, cat) => sum + cat.spent, 0)

  return (
    <div className="flex flex-col min-h-screen">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="flex h-14 items-center gap-4 px-4 lg:px-6">
          <SidebarTrigger />
          <div className="flex-1">
            <h1 className="text-lg font-semibold">Budget & Goals</h1>
          </div>
          <div className="flex gap-2">
            <Button 
              size="sm" 
              variant="outline"
              onClick={() => setShowBudgetForm(!showBudgetForm)}
            >
              Set Budget
            </Button>
            <Button 
              size="sm" 
              className="bg-emerald-600 hover:bg-emerald-700"
              onClick={() => setShowGoalForm(!showGoalForm)}
            >
              <Plus className="h-4 w-4 mr-2" />
              New Goal
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 space-y-6 p-4 lg:p-6">
        {/* Budget Overview */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card className="border-l-4 border-l-blue-500">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Budget</CardTitle>
              <DollarSign className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">${totalBudget}</div>
              <p className="text-xs text-muted-foreground">Monthly budget</p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-red-500">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Spent</CardTitle>
              <TrendingUp className="h-4 w-4 text-red-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">${totalSpent.toFixed(2)}</div>
              <p className="text-xs text-muted-foreground">
                {((totalSpent / totalBudget) * 100).toFixed(1)}% of budget
              </p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-emerald-500">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Remaining</CardTitle>
              <PiggyBank className="h-4 w-4 text-emerald-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-emerald-600">
                ${(totalBudget - totalSpent).toFixed(2)}
              </div>
              <p className="text-xs text-muted-foreground">Available to spend</p>
            </CardContent>
          </Card>
        </div>

        {/* Set Budget Form */}
        {showBudgetForm && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5" />
                Set Monthly Budget
              </CardTitle>
              <CardDescription>Define spending limits for each category</CardDescription>
            </CardHeader>
            <CardContent>
              <form className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="category">Category</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="food">Food</SelectItem>
                        <SelectItem value="transport">Transport</SelectItem>
                        <SelectItem value="education">Education</SelectItem>
                        <SelectItem value="entertainment">Entertainment</SelectItem>
                        <SelectItem value="shopping">Shopping</SelectItem>
                        <SelectItem value="health">Health</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="budgetAmount">Budget Amount ($)</Label>
                    <Input id="budgetAmount" type="number" step="0.01" placeholder="0.00" />
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700">
                    Set Budget
                  </Button>
                  <Button 
                    type="button" 
                    variant="outline"
                    onClick={() => setShowBudgetForm(false)}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Budget Progress */}
        <Card>
          <CardHeader>
            <CardTitle>Budget Progress</CardTitle>
            <CardDescription>Track your spending against your budget</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {budgetCategories.map((item) => {
                const percentage = (item.spent / item.budget) * 100
                const isOverBudget = percentage > 100
                
                return (
                  <div key={item.category} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{item.category}</span>
                        {isOverBudget && (
                          <Badge variant="destructive" className="text-xs">
                            Over Budget
                          </Badge>
                        )}
                      </div>
                      <div className="text-right">
                        <span className="text-sm font-medium">
                          ${item.spent} / ${item.budget}
                        </span>
                      </div>
                    </div>
                    <Progress 
                      value={Math.min(percentage, 100)} 
                      className={`h-3 ${isOverBudget ? '[&>div]:bg-red-500' : '[&>div]:bg-emerald-500'}`}
                    />
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>{percentage.toFixed(1)}% used</span>
                      <span>${(item.budget - item.spent).toFixed(2)} remaining</span>
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>

        {/* Savings Goals Form */}
        {showGoalForm && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Plus className="h-5 w-5" />
                Create Savings Goal
              </CardTitle>
              <CardDescription>Set a target and deadline for your savings</CardDescription>
            </CardHeader>
            <CardContent>
              <form className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="goalName">Goal Name</Label>
                    <Input id="goalName" placeholder="e.g., Emergency Fund" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="targetAmount">Target Amount ($)</Label>
                    <Input id="targetAmount" type="number" step="0.01" placeholder="1000.00" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="currentAmount">Current Amount ($)</Label>
                    <Input id="currentAmount" type="number" step="0.01" placeholder="0.00" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="deadline">Target Date</Label>
                    <Input id="deadline" type="date" />
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700">
                    Create Goal
                  </Button>
                  <Button 
                    type="button" 
                    variant="outline"
                    onClick={() => setShowGoalForm(false)}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Savings Goals */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5" />
              Savings Goals
            </CardTitle>
            <CardDescription>Track your progress towards financial goals</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {savingsGoals.map((goal) => {
                const percentage = (goal.current / goal.target) * 100
                
                return (
                  <Card key={goal.id} className="relative overflow-hidden">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-lg">{goal.name}</CardTitle>
                      <CardDescription>Due: {goal.deadline}</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="text-center">
                        <div className="relative w-24 h-24 mx-auto">
                          <svg className="w-24 h-24 transform -rotate-90" viewBox="0 0 100 100">
                            <circle
                              cx="50"
                              cy="50"
                              r="40"
                              stroke="currentColor"
                              strokeWidth="8"
                              fill="transparent"
                              className="text-muted-foreground/20"
                            />
                            <circle
                              cx="50"
                              cy="50"
                              r="40"
                              stroke="currentColor"
                              strokeWidth="8"
                              fill="transparent"
                              strokeDasharray={`${2 * Math.PI * 40}`}
                              strokeDashoffset={`${2 * Math.PI * 40 * (1 - percentage / 100)}`}
                              className={`text-${goal.color}-500 transition-all duration-300`}
                            />
                          </svg>
                          <div className="absolute inset-0 flex items-center justify-center">
                            <span className="text-lg font-bold">{percentage.toFixed(0)}%</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="text-center space-y-1">
                        <p className="text-2xl font-bold text-emerald-600">
                          ${goal.current}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          of ${goal.target} goal
                        </p>
                        <p className="text-xs text-muted-foreground">
                          ${goal.target - goal.current} remaining
                        </p>
                      </div>
                      
                      <Button size="sm" className="w-full" variant="outline">
                        Add Money
                      </Button>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
