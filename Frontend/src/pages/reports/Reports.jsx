import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import toast from "react-hot-toast";

import ReportSummaryCards from "../../components/reports/ReportSummaryCards.jsx";
import { getAgentPerformanceReport, getReportSummary, getTicketCategoryReport, getTicketPriorityReport, getTicketStatusReport, getTicketTrendReport, getUserReport } from "../../services/reportService.js";
import TicketStatusChart from "../../components/reports/TicketStatusChart.jsx";
import TicketPriorityChart from "../../components/reports/TicketPriorityChart.jsx";
import TicketCategoryChart from "../../components/reports/TicketCategoryChart.jsx";
import TicketTrendChart from "../../components/reports/TicketTrendChart.jsx";
import ReportFilters from "../../components/reports/ReportFilters.jsx";
import UserStatistics from "../../components/reports/UserStatistics.jsx";
import AgentPerformance from "../../components/reports/AgentPerformance.jsx";
import ReportSection from "../../components/reports/ReportSection.jsx";

function Reports() {
  const { user } = useSelector((state) => state.auth);

  const [summary, setSummary] = useState({});
  const [loading, setLoading] = useState(true);

  const [statusData, setStatusData] = useState([]);
  const [statusLoading, setStatusLoading] = useState(true);

  const [priorityData, setPriorityData] = useState([]);
  const [priorityLoading, setPriorityLoading] = useState(true);

  const [categoryData, setCategoryData] = useState([]);
  const [categoryLoading, setCategoryLoading] = useState(true);

  const [trendData, setTrendData] = useState([]);
  const [trendLoading, setTrendLoading] = useState(true);

  const [trendDays, setTrendDays] = useState(30);

  const [userReport, setUserReport] = useState({});
  const [userReportLoading, setUserReportLoading] = useState(false);

  const [agentPerformance, setAgentPerformance] = useState([]);
  const [agentPerformanceLoading, setAgentPerformanceLoading] = useState(false);

  const [refreshKey, setRefreshKey] = useState(0);

  const [lastUpdated, setLastUpdated] = useState(null);

  useEffect(() => {
    const fetchSummary = async () => {
      setLoading(true);

      try {
        const response = await getReportSummary();

        setSummary(response.data || {});

      } catch (error) {
        toast.error(
          error.response?.data?.message || "Unable to load report summary.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchSummary();
  }, [refreshKey]);

  useEffect(() => {
    const fetchStatusReport = async () => {
      setStatusLoading(true);

      try {
        const response = await getTicketStatusReport();

        setStatusData(response.data || []);
      } catch (error) {
        toast.error(
          error.response?.data?.message ||
            "Unable to load ticket status report.",
        );
      } finally {
        setStatusLoading(false);
      }
    };

    fetchStatusReport();
  }, [refreshKey]);


  useEffect(() => {
    const fetchPriorityReport = async () => {
      setPriorityLoading(true);

      try {
        const response = await getTicketPriorityReport();
        setPriorityData(response.data || []);
      } catch (error) {
        toast.error(
          error.response?.data?.message ||
            "Unable to load ticket priority report.",
        );
      } finally {
        setPriorityLoading(false);
      }
    };

    fetchPriorityReport();
  }, [refreshKey]);

  useEffect(() => {
    const fetchCategoryReport = async () => {
      setCategoryLoading(true);

      try {
        const response = await getTicketCategoryReport();
        setCategoryData(response.data || []);
      } catch (error) {
        toast.error(
          error.response?.data?.message ||
            "Unable to load ticket category report.",
        );
      } finally {
        setCategoryLoading(false);
      }
    };

    fetchCategoryReport();
  }, [refreshKey]);

  useEffect(() => {
    const fetchTrendReport = async () => {
      setTrendLoading(true);

      try {
        const response = await getTicketTrendReport(trendDays);
        setTrendData(response.data || []);
      } catch (error) {
        toast.error(
          error.response?.data?.message ||
            "Unable to load ticket trend report.",
        );
      } finally {
        setTrendLoading(false);
      }
    };

    fetchTrendReport();
  }, [trendDays, refreshKey]);


  useEffect(() => {
    if (user?.role !== "Admin") {
      return;
    }

    const fetchUserReport = async () => {
      setUserReportLoading(true);

      try {
        const response = await getUserReport();
        setUserReport(response.data || {});
      } catch (error) {
        toast.error(
          error.response?.data?.message || "Unable to load user statistics.",
        );
      } finally {
        setUserReportLoading(false);
      }
    };

    fetchUserReport();
  }, [user?.role, refreshKey]);

  useEffect(() => {
    if (user?.role !== "Admin") {
      return;
    }

    const fetchAgentPerformance = async () => {
      setAgentPerformanceLoading(true);

      try {
        const response = await getAgentPerformanceReport();
        setAgentPerformance(response.data || []);
      } catch (error) {
        toast.error(
          error.response?.data?.message || "Unable to load agent performance.",
        );
      } finally {
        setAgentPerformanceLoading(false);
      }
    };

    fetchAgentPerformance();
  }, [user?.role, refreshKey]);


  useEffect(() => {
    const allReportsLoaded =
      !loading &&
      !statusLoading &&
      !priorityLoading &&
      !categoryLoading &&
      !trendLoading &&
      !userReportLoading &&
      !agentPerformanceLoading;

    if (allReportsLoaded) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setLastUpdated(new Date());
    }
  }, [
    loading,
    statusLoading,
    priorityLoading,
    categoryLoading,
    trendLoading,
    userReportLoading,
    agentPerformanceLoading,
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Reports</h1>

        <p className="mt-1 text-sm text-slate-400">
          View ticket and performance reports.
        </p>
      </div>
      <ReportFilters
        days={trendDays}
        onDaysChange={setTrendDays}
        onRefresh={() => setRefreshKey((value) => value + 1)}
        lastUpdated={lastUpdated}
        loading={
          loading ||
          statusLoading ||
          priorityLoading ||
          categoryLoading ||
          trendLoading ||
          userReportLoading ||
          agentPerformanceLoading
        }
      />
      <ReportSummaryCards summary={summary} loading={loading} />
      {user?.role === "Admin" && (
        <ReportSection className="grid-cols-1">
          <UserStatistics data={userReport} loading={userReportLoading} />

          <AgentPerformance
            data={agentPerformance}
            loading={agentPerformanceLoading}
          />
        </ReportSection>
      )}

      <ReportSection className="grid-cols-1 xl:grid-cols-2">
        <TicketStatusChart data={statusData} loading={statusLoading} />

        <TicketPriorityChart data={priorityData} loading={priorityLoading} />
      </ReportSection>

      <ReportSection className="grid-cols-1">
        <TicketCategoryChart data={categoryData} loading={categoryLoading} />

        <TicketTrendChart data={trendData} loading={trendLoading} />
      </ReportSection>
    </div>
  );
}

export default Reports;
