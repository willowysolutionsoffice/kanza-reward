import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export default function DashboardHome() {
	return (
		<div className="p-6">
			<div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
				<Card>
					<CardHeader>
						<CardTitle>Total Users</CardTitle>
					</CardHeader>
					<CardContent className="text-3xl font-bold">1,284</CardContent>
				</Card>
				<Card>
					<CardHeader>
						<CardTitle>Active Today</CardTitle>
					</CardHeader>
					<CardContent className="text-3xl font-bold">312</CardContent>
				</Card>
				<Card>
					<CardHeader>
						<CardTitle>Revenue</CardTitle>
					</CardHeader>
					<CardContent className="text-3xl font-bold">$12.3k</CardContent>
				</Card>
				<Card>
					<CardHeader>
						<CardTitle>Errors</CardTitle>
					</CardHeader>
					<CardContent className="text-3xl font-bold">7</CardContent>
				</Card>
			</div>
		</div>
	)
}



