import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

function TicketTrendChart({ data = [], loading = false }) {
  const totalTickets = data.reduce(
    (sum, item) => sum + Number(item.total || 0),
    0,
  );

  const chartData = data.map((item) => ({
    date: item.date,
    total: Number(item.total || 0),
  }));

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-white">
            Ticket Creation Trend
          </h2>

          <p className="text-sm text-slate-400">
            Number of tickets created over time.
          </p>
        </div>

        <div className="rounded-lg border border-slate-800 bg-slate-950 px-3 py-2">
          <p className="text-xs text-slate-500">Tickets in Period</p>

          <p className="text-lg font-semibold text-white">
            {loading ? "—" : totalTickets}
          </p>
        </div>
      </div>

      <div className="mt-6 h-80">
        {loading ? (
          <div className="flex h-full items-center justify-center">
            <p className="text-sm text-slate-400">Loading report...</p>
          </div>
        ) : chartData.length === 0 ? (
          <div className="flex h-full items-center justify-center">
            <p className="text-sm text-slate-400">
              No ticket trend data available.
            </p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={chartData}
              margin={{
                top: 10,
                right: 20,
                left: 0,
                bottom: 10,
              }}
            >
              <CartesianGrid strokeDasharray="3 3" />

              <XAxis
                dataKey="date"
                axisLine={false}
                tickLine={false}
                tickFormatter={(value) =>
                  new Date(value).toLocaleDateString("en-IN", {
                    day: "2-digit",
                    month: "short",
                  })
                }
              />

              <YAxis allowDecimals={false} axisLine={false} tickLine={false} />

              <Tooltip
                labelFormatter={(value) =>
                  new Date(value).toLocaleDateString("en-IN", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })
                }
                formatter={(value) => [`${value} tickets`, "Created"]}
              />

              <Line
                type="monotone"
                dataKey="total"
                strokeWidth={3}
                dot={{ r: 4 }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}

export default TicketTrendChart;
