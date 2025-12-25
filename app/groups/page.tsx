"use client"

import { useState } from "react"
import { Plus, Users, DollarSign, CheckCircle, Clock } from 'lucide-react'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Separator } from "@/components/ui/separator"

const groups = [
  {
    id: 1,
    name: "Roommates",
    members: ["John", "Alice", "Bob"],
    totalExpenses: 450.75,
    yourShare: 150.25,
    settled: false
  },
  {
    id: 2,
    name: "Study Group",
    members: ["John", "Sarah", "Mike", "Emma"],
    totalExpenses: 89.60,
    yourShare: 22.40,
    settled: true
  }
]

const settlements = [
  { id: 1, group: "Roommates", person: "Alice", amount: 45.50, status: "pending" },
  { id: 2, group: "Roommates", person: "Bob", amount: 32.25, status: "pending" },
  { id: 3, group: "Study Group", person: "Sarah", amount: 15.80, status: "settled" },
]

export default function GroupsPage() {
  const [showCreateForm, setShowCreateForm] = useState(false)

  return (
    <div className="flex flex-col min-h-screen">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="flex h-14 items-center gap-4 px-4 lg:px-6">
          <SidebarTrigger />
          <div className="flex-1">
            <h1 className="text-lg font-semibold">Group Expenses</h1>
          </div>
          <Button 
            size="sm" 
            className="bg-emerald-600 hover:bg-emerald-700"
            onClick={() => setShowCreateForm(!showCreateForm)}
          >
            <Plus className="h-4 w-4 mr-2" />
            New Group
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 space-y-6 p-4 lg:p-6">
        {/* Create Group Form */}
        {showCreateForm && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Plus className="h-5 w-5" />
                Create New Group
              </CardTitle>
              <CardDescription>Start splitting expenses with friends</CardDescription>
            </CardHeader>
            <CardContent>
              <form className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="groupName">Group Name</Label>
                    <Input id="groupName" placeholder="e.g., Roommates, Study Group" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="members">Add Members (Email)</Label>
                    <Input id="members" placeholder="friend@email.com" />
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700">
                    Create Group
                  </Button>
                  <Button 
                    type="button" 
                    variant="outline"
                    onClick={() => setShowCreateForm(false)}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Your Groups */}
        <div className="grid gap-6 md:grid-cols-2">
          {groups.map((group) => (
            <Card key={group.id} className="hover:shadow-md transition-shadow">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Users className="h-5 w-5" />
                    {group.name}
                  </CardTitle>
                  <Badge variant={group.settled ? "default" : "secondary"}>
                    {group.settled ? "Settled" : "Active"}
                  </Badge>
                </div>
                <CardDescription>
                  {group.members.length} members
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-2">
                  {group.members.map((member, index) => (
                    <Avatar key={index} className="h-8 w-8">
                      <AvatarFallback className="text-xs">
                        {member.slice(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                  ))}
                </div>
                
                <Separator />
                
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Total Expenses</p>
                    <p className="font-semibold text-lg">${group.totalExpenses}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Your Share</p>
                    <p className="font-semibold text-lg text-emerald-600">${group.yourShare}</p>
                  </div>
                </div>
                
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" className="flex-1">
                    Add Expense
                  </Button>
                  <Button size="sm" variant="outline" className="flex-1">
                    View Details
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Settlement Tracking */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5" />
              Settlement Tracking
            </CardTitle>
            <CardDescription>Keep track of who owes what</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {settlements.map((settlement) => (
                <div key={settlement.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-4">
                    <div className={`h-10 w-10 rounded-full flex items-center justify-center ${
                      settlement.status === 'settled' 
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300' 
                        : 'bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300'
                    }`}>
                      {settlement.status === 'settled' ? (
                        <CheckCircle className="h-5 w-5" />
                      ) : (
                        <Clock className="h-5 w-5" />
                      )}
                    </div>
                    <div>
                      <p className="font-medium">
                        {settlement.person} • {settlement.group}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        ${settlement.amount} {settlement.status === 'settled' ? 'settled' : 'pending'}
                      </p>
                    </div>
                  </div>
                  {settlement.status === 'pending' && (
                    <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700">
                      Mark Settled
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Quick Split Calculator */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Split Calculator</CardTitle>
            <CardDescription>Calculate how to split an expense</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="totalAmount">Total Amount ($)</Label>
                <Input id="totalAmount" type="number" step="0.01" placeholder="0.00" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="people">Number of People</Label>
                <Input id="people" type="number" placeholder="2" />
              </div>
              <div className="space-y-2">
                <Label>&nbsp;</Label>
                <Button className="w-full bg-blue-600 hover:bg-blue-700">
                  Calculate Split
                </Button>
              </div>
            </div>
            <div className="mt-4 p-4 bg-muted rounded-lg">
              <p className="text-sm text-muted-foreground">Each person pays:</p>
              <p className="text-2xl font-bold text-blue-600">$0.00</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
