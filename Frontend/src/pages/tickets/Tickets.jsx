import { useCallback, useEffect, useState } from "react";
import { useSelector } from "react-redux";
import toast from "react-hot-toast";

import PageHeader from "../../components/common/PageHeader.jsx";
import Button from "../../components/common/Button.jsx";
import Modal from "../../components/common/Modal.jsx";
import TicketFilters from "../../components/tickets/TicketFilters.jsx";
import TicketTable from "../../components/tickets/TicketTable.jsx";
import TicketForm from "../../components/tickets/TicketForm.jsx";
import TicketDetailsModal from "../../components/tickets/TicketDetailsModal.jsx";
import ConfirmDialog from "../../components/common/ConfirmDialog.jsx";
import {
  createTicket,
  deleteTicket,
  getTicketById,
  getTickets,
  updateTicketStatus,
} from "../../services/ticketService.js";
import { getCategories } from "../../services/categoryService.js";
import Pagination from "../../components/common/Pagination.jsx";
import useDebounce from "../../hooks/useDebounce.js";
import TicketAssignmentModal from "../../components/tickets/TicketAssignmentModal.jsx";

function Tickets() {
  const user = useSelector((store) => store.auth.user);

  const canManageTickets =
    user?.role === "Admin" || user?.role === "Support Agent";
  
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);

  const [page, setPage] = useState(1);
  const [limit] = useState(5);
  const [totalPages, setTotalPages] = useState(1);

  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 500);

  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");

  const [category, setCategory] = useState("");

  const [sort, setSort] = useState("newest");
  const [assignment, setAssignment] = useState("");

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);

  const [showAssignmentModal, setShowAssignmentModal] = useState(false);
  const [selectedAssignmentTicket, setSelectedAssignmentTicket] =
    useState(null);

  const [detailsLoading, setDetailsLoading] = useState(false);

  const [statusLoading, setStatusLoading] = useState(false);

  const [selectedTicket, setSelectedTicket] = useState(null);

  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const [ticketToDelete, setTicketToDelete] = useState(null);

  const [deleteLoading, setDeleteLoading] = useState(false);

  const [createLoading, setCreateLoading] = useState(false);

  const [formData, setFormData] = useState({
    subject: "",
    description: "",
    category_id: "",
    priority: "Medium",
  });

  const [categories, setCategories] = useState([]);

  const hasActiveFilters =
    search.trim() ||
    status ||
    priority ||
    category ||
    assignment ||
    sort !== "newest";

  /*
   * Fetch all tickets
   */
  const fetchTickets = useCallback(async () => {
    try {
      setLoading(true);

      const response = await getTickets({
        page,
        limit,
        search: debouncedSearch,
        status,
        priority,
        category,
        sort,
        assignment,
      });

      setTickets(response.tickets);

      setTotalPages(response.pagination.totalPages);
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to load tickets.");
    } finally {
      setLoading(false);
    }
  }, [
    page,
    limit,
    debouncedSearch,
    status,
    priority,
    category,
    sort,
    assignment,
  ]);

  /*
   * Fetch categories
   */
  const fetchCategories = useCallback(async () => {
    try {
      const response = await getCategories({
        activeOnly: true,
      });

      setCategories(response.categories);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to load categories.",
      );
    }
  }, []);

  /*
   * Load page data
   */
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchTickets();
    fetchCategories();
  }, [fetchTickets, fetchCategories]);

  const handleViewTicket = async (ticket) => {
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

  const handleStatusChange = async (newStatus) => {
    if (!selectedTicket) {
      return;
    }

    const previousStatus = selectedTicket.status;

    if (newStatus === previousStatus) {
      return;
    }

    setStatusLoading(true);

    try {
      const response = await updateTicketStatus(selectedTicket.id, newStatus);

      setSelectedTicket((currentTicket) => ({
        ...currentTicket,
        status: newStatus,
      }));

      toast.success(response.message || "Ticket status updated successfully.");

      await fetchTickets();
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
        assigned_by: assignment.assigned_by,
        assigned_by_name: assignment.assigned_by_name,
      };
    });

    setTickets((currentTickets) =>
      currentTickets.map((ticket) =>
        ticket.id === assignment.ticket_id
          ? {
              ...ticket,
              assigned_to: assignment.assigned_to,
              assigned_to_name: assignment.assigned_to_name,
              assigned_by: assignment.assigned_by,
              assigned_by_name: assignment.assigned_by_name,
            }
          : ticket,
      ),
    );
  };

  const handleAssignTicket = (ticket) => {
    setSelectedAssignmentTicket(ticket);
    setShowAssignmentModal(true);
  };

  const handleDeleteTicket = (ticket) => {
    setTicketToDelete(ticket);
    setShowDeleteDialog(true);
  };

  const handleAssignmentClose = () => {
    setShowAssignmentModal(false);
    setSelectedAssignmentTicket(null);
  };

  const confirmDeleteTicket = async () => {
    if (!ticketToDelete) {
      return;
    }

    setDeleteLoading(true);

    try {
      const response = await deleteTicket(ticketToDelete.id);

      toast.success(response.message || "Ticket deleted successfully.");

      setShowDeleteDialog(false);
      setTicketToDelete(null);

      await fetchTickets();
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to delete ticket.");
    } finally {
      setDeleteLoading(false);
    }
  };

  /*
   * Handle form changes
   */
  const handleFormChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const resetForm = () => {
    setFormData({
      subject: "",
      description: "",
      category_id: "",
      priority: "Medium",
    });
  };

  /*
   * Create ticket
   */
  const handleCreateTicket = async (event) => {
    event.preventDefault();

    setCreateLoading(true);

    try {
      const response = await createTicket(formData);

      toast.success(response.message || "Ticket created successfully.");

      setShowCreateModal(false);

      resetForm();

      /*
       * Refresh ticket list
       */
      await fetchTickets();
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to create ticket.");
    } finally {
      setCreateLoading(false);
    }
  };

  const handleClearFilters = () => {
    setSearch("");
    setStatus("");
    setPriority("");
    setCategory("");
    setPage(1);
    setSort("newest");
    setAssignment("");
  };

  return (
    <div>
      <PageHeader
        title="Tickets"
        description="Manage and track support tickets."
        action={
          <Button onClick={() => setShowCreateModal(true)}>
            Create Ticket
          </Button>
        }
      />

      <TicketFilters
        search={search}
        onSearchChange={(event) => {
          setSearch(event.target.value);
          setPage(1);
        }}
        status={status}
        onStatusChange={(event) => {
          setStatus(event.target.value);
          setPage(1);
        }}
        priority={priority}
        onPriorityChange={(event) => {
          setPriority(event.target.value);
          setPage(1);
        }}
        category={category}
        onCategoryChange={(event) => {
          setCategory(event.target.value);
          setPage(1);
        }}
        sort={sort}
        onSortChange={(event) => {
          setSort(event.target.value);
          setPage(1);
        }}
        assignment={assignment}
        onAssignmentChange={(event) => {
          setAssignment(event.target.value);
          setPage(1);
        }}
        categories={categories}
        onClearFilters={handleClearFilters}
        hasActiveFilters={hasActiveFilters}
        canAssign={canManageTickets}
      />

      <TicketTable
        tickets={tickets}
        loading={loading}
        onView={handleViewTicket}
        onDelete={handleDeleteTicket}
        canAssign={canManageTickets}
        hasActiveFilters={hasActiveFilters}
        onAssign={handleAssignTicket}
        currentPage={page}
        limit={limit}
        assignedTicket={selectedAssignmentTicket}
      />

      <Pagination
        currentPage={page}
        totalPages={totalPages}
        onPageChange={setPage}
      />

      <Modal
        isOpen={showCreateModal}
        onClose={() => {
          setShowCreateModal(false);
          resetForm();
        }}
        title="Create Ticket"
        size="lg"
      >
        <TicketForm
          formData={formData}
          onChange={handleFormChange}
          onSubmit={handleCreateTicket}
          onCancel={() => {
            setShowCreateModal(false);
            resetForm();
          }}
          categories={categories}
          loading={createLoading}
        />
      </Modal>
      <TicketDetailsModal
        isOpen={showDetailsModal}
        onClose={() => {
          setShowDetailsModal(false);
          setSelectedTicket(null);
        }}
        ticket={selectedTicket}
        loading={detailsLoading}
        onStatusChange={handleStatusChange}
        statusLoading={statusLoading}
        onAssigned={handleAssignment}
      />

      <TicketAssignmentModal
        isOpen={showAssignmentModal}
        onClose={handleAssignmentClose}
        ticket={selectedAssignmentTicket}
        onAssigned={(assignment) => {
          handleAssignment(assignment);
          handleAssignmentClose();
        }}
      />

      <ConfirmDialog
        isOpen={showDeleteDialog}
        onClose={() => {
          setShowDeleteDialog(false);
          setTicketToDelete(null);
        }}
        onConfirm={confirmDeleteTicket}
        title="Delete Ticket"
        message={
          ticketToDelete
            ? `Are you sure you want to delete ticket ${ticketToDelete.ticket_code}?`
            : "Are you sure you want to delete this ticket?"
        }
        confirmText="Delete"
        loading={deleteLoading}
      />
    </div>
  );
}

export default Tickets;
