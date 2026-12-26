import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

function TicketStatusChart({ data = [], loading = false }) {
  const totalTickets = data.reduce(
    (sum, item) => sum + Number(item.total || 0),
    0,
  );

  const chartData = data.map((item) => ({
    status: item.status,
    total: Number(item.total || 0),
    percentage:
      totalTickets > 0
        ? Math.round((Number(item.total || 0) / totalTickets) * 100)
        : 0,
  }));

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-white">
            Tickets by Status
          </h2>

          <p className="text-sm text-slate-400">
            Distribution of tickets across workflow states.
          </p>
        </div>

        <div className="rounded-lg border border-slate-800 bg-slate-950 px-3 py-2">
          <p className="text-xs text-slate-500">Total Tickets</p>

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
            <p className="text-sm text-slate-400">No ticket data available.</p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              layout="vertical"
              margin={{
                top: 10,
                right: 40,
                left: 10,
                bottom: 10,
              }}
            >
              <CartesianGrid strokeDasharray="3 3" horizontal={false} />

              <XAxis
                type="number"
                allowDecimals={false}
                axisLine={false}
                tickLine={false}
              />

              <YAxis
                type="category"
                dataKey="status"
                width={90}
                axisLine={false}
                tickLine={false}
              />

              <Tooltip
                formatter={(value, name, item) => [
                  `${value} tickets (${item.payload.percentage}%)`,
                  "Tickets",
                ]}
              />

              <Bar
                dataKey="total"
                name="Tickets"
                radius={[0, 6, 6, 0]}
                barSize={28}
              >
                {chartData.map((item) => (
                  <Cell key={item.status} />
                ))}

                <LabelList
                  dataKey="total"
                  position="right"
                  formatter={(value) => value}
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3 xl:grid-cols-4">
        {chartData.map((item) => (
          <div
            key={item.status}
            className="rounded-lg border border-slate-800 bg-slate-950 p-3"
          >
            <p className="text-xs text-slate-500">{item.status}</p>

            <div className="mt-1 flex items-end justify-between gap-2">
              <p className="text-lg font-semibold text-white">{item.total}</p>

              <span className="text-xs text-slate-400">{item.percentage}%</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default TicketStatusChart;
