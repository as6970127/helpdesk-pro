import { useState } from "react";
import { useSelector } from "react-redux";
import toast from "react-hot-toast";

import PageHeader from "../../components/common/PageHeader.jsx";
import DashboardStats from "../../components/dashboard/DashboardStats.jsx";
import RecentActivity from "../../components/dashboard/RecentActivity.jsx";
import RecentTickets from "../../components/dashboard/RecentTickets.jsx";
import TicketDetailsModal from "../../components/tickets/TicketDetailsModal.jsx";
import { getTicketById } from "../../services/ticketService.js";
import { updateTicketStatus } from "../../services/dashboardService.js";

function Dashboard() {

  const currentUser = useSelector((store) => store.auth.user);

const canManageTickets =
    currentUser?.role === "Admin" || currentUser?.role === "Support Agent" || currentUser?.role === "Employee";
  
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [statusLoading, setStatusLoading] = useState(false);
  const [dashboardRefreshKey, setDashboardRefreshKey] = useState(0);

  const handleTicketClick = async (ticket) => {
    setSelectedTicket(null);
    setDetailsLoading(true);
    setShowDetailsModal(true);

    try {
      const ticketDetails = await getTicketById(ticket.id);
      setSelectedTicket(ticketDetails);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to load ticket details.",
      );

      setShowDetailsModal(false);
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleStatusChange = async (status) => {
    if (!selectedTicket) return;

    setStatusLoading(true);

    try {
      await updateTicketStatus(selectedTicket.id, status);

      const updatedTicket = await getTicketById(selectedTicket.id);

      setSelectedTicket(updatedTicket);

      setDashboardRefreshKey((current) => current + 1);

      toast.success("Ticket status updated successfully.");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to update ticket status.",
      );
    } finally {
      setStatusLoading(false);
    }
  };

  const handleAssignment = (assignment) => {
    if (!assignment) {
      return;
    }

    setSelectedTicket((currentTicket) => {
      if (!currentTicket) {
        return currentTicket;
      }

      return {
        ...currentTicket,
        assigned_to: assignment.assigned_to,
        assigned_to_name: assignment.assigned_to_name,
      };
    });

    setDashboardRefreshKey((current) => current + 1);
  };

  return (
    <div>
      <PageHeader
        title="Dashboard"
        description="Overview of your HelpDesk Pro system."
      />
      <DashboardStats refreshKey={dashboardRefreshKey} />
      <div className="mt-6 grid grid-cols-1 items-start gap-6 xl:grid-cols-2">
        <RecentTickets
          onTicketClick={handleTicketClick}
          updatedTicket={selectedTicket}
        />
        <RecentActivity refreshKey={dashboardRefreshKey} />
      </div>
      <TicketDetailsModal
        isOpen={showDetailsModal}
        onClose={() => {
          setShowDetailsModal(false);
          setSelectedTicket(null);
        }}
        ticket={selectedTicket}
        loading={detailsLoading}
        canUpdateStatus={canManageTickets}
        onStatusChange={handleStatusChange}
        statusLoading={statusLoading}
        onAssigned={handleAssignment}
      />
    </div>
  );
}

export default Dashboard;
