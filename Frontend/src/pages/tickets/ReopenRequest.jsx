import PageHeader from "../../components/common/PageHeader.jsx";
import ReopenRequestList from "../../components/tickets/ReopenRequestList.jsx";

function ReopenRequests() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Reopen Requests"
        description="Review and manage employee requests to reopen closed tickets."
      />

      <ReopenRequestList />
    </div>
  );
}

export default ReopenRequests;
