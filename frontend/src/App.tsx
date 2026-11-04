
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import {
  Users,
  UserRound,
  Package,
  Truck,
  ShoppingCart,
  ClipboardList,
  Activity,
  Plus,
  Eye,
  Pencil,
  Trash2,
  X,
  Search,
} from "lucide-react";
import "./App.css";

const API = "http://127.0.0.1:8000";

// TYPES

type Member = {
  member_id: number;
  person_id: number;
  name: string;
  address: string | null;
  phone: string | null;
  dob: string | null;
  membership_type: string | null;
  join_date: string | null;
  gender: string | null;
};

type MemberForm = {
  name: string;
  address: string;
  phone: string;
  dob: string;
  join_date: string;
  gender: string;
  membership_type: string;
};

type Employee = {
  employee_id: number;
  person_id: number;
  name: string;
  address: string | null;
  phone: string | null;
  dob: string | null;
};

type EmployeeForm = {
  name: string;
  address: string;
  phone: string;
  dob: string;
};

type Item = {
  item_number: number;
  quantity: number | null;
  date_next_order: string | null;
};

type Vendor = {
  vendor_name: string;
  phone_number: string | null;
};

// DEFAULT FORM VALUES

const emptyMemberForm: MemberForm = {
  name: "",
  address: "",
  phone: "",
  dob: "",
  join_date: new Date().toLocaleDateString("en-CA"),
  gender: "",
  membership_type: "",
};

const emptyEmployeeForm: EmployeeForm = {
  name: "",
  address: "",
  phone: "",
  dob: "",
};

// MAIN APPLICATION

function App() {
  const [activePage, setActivePage] = useState("Dashboard");

  const [members, setMembers] = useState<Member[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [vendors, setVendors] = useState<Vendor[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // MEMBER STATE

  const [memberModal, setMemberModal] = useState<
    "add" | "edit" | "view" | null
  >(null);

  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  const [memberForm, setMemberForm] =
    useState<MemberForm>(emptyMemberForm);
  const [memberSearch, setMemberSearch] = useState("");

  const [memberSaving, setMemberSaving] = useState(false);
  const [memberFormError, setMemberFormError] = useState("");

  // EMPLOYEE STATE

  const [employeeModal, setEmployeeModal] = useState<
    "add" | "edit" | "view" | null
  >(null);

  const [selectedEmployee, setSelectedEmployee] =
    useState<Employee | null>(null);

  const [employeeForm, setEmployeeForm] =
    useState<EmployeeForm>(emptyEmployeeForm);

  const [employeeSearch, setEmployeeSearch] = useState("");

  const [employeeSaving, setEmployeeSaving] = useState(false);
  const [employeeFormError, setEmployeeFormError] = useState("");

  // LOAD DATA

  async function loadData() {
    try {
      setError("");

      const [memberRes, itemRes, employeeRes, vendorRes] =
        await Promise.all([
          fetch(`${API}/members/`),
          fetch(`${API}/items/`),
          fetch(`${API}/employees/`),
          fetch(`${API}/vendors/`),
        ]);

      if (
        ![memberRes, itemRes, employeeRes, vendorRes].every(
          (response) => response.ok
        )
      ) {
        throw new Error("Could not load data from the Fit4Life API.");
      }

      const [memberData, itemData, employeeData, vendorData] =
        await Promise.all([
          memberRes.json(),
          itemRes.json(),
          employeeRes.json(),
          vendorRes.json(),
        ]);

      setMembers(memberData);
      setItems(itemData);
      setEmployees(employeeData);
      setVendors(vendorData);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  // MEMBER FUNCTIONS

  function openAddMember() {
    setSelectedMember(null);
    setMemberForm({
      ...emptyMemberForm,
      join_date: new Date().toLocaleDateString("en-CA"),
    });
    setMemberFormError("");
    setMemberModal("add");
  }

  function openEditMember(member: Member) {
    setSelectedMember(member);

    setMemberForm({
      name: member.name,
      address: member.address ?? "",
      phone: member.phone ?? "",
      dob: member.dob ?? "",
      join_date: member.join_date ?? "",
      gender: member.gender ?? "",
      membership_type: member.membership_type ?? "",
    });

    setMemberFormError("");
    setMemberModal("edit");
  }

  function openViewMember(member: Member) {
    setSelectedMember(member);
    setMemberModal("view");
  }

  function closeMemberModal() {
    if (memberSaving) return;

    setMemberModal(null);
    setSelectedMember(null);
    setMemberFormError("");
  }

  async function saveMember(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setMemberSaving(true);
    setMemberFormError("");

    const payload = {
      name: memberForm.name.trim(),
      address: memberForm.address.trim() || null,
      phone: memberForm.phone.trim() || null,
      dob: memberForm.dob || null,
      join_date: memberForm.join_date || null,
      gender: memberForm.gender || null,
      membership_type: memberForm.membership_type || null,
    };

    try {
      const isEditing = memberModal === "edit";

      const url = isEditing
        ? `${API}/members/${selectedMember?.member_id}`
        : `${API}/members/`;

      const response = await fetch(url, {
        method: isEditing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const result = await response.json().catch(() => null);

        throw new Error(
          result?.detail
            ? typeof result.detail === "string"
              ? result.detail
              : JSON.stringify(result.detail)
            : "Could not save member."
        );
      }

      await loadData();

      setMemberModal(null);
      setSelectedMember(null);
    } catch (err) {
      setMemberFormError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setMemberSaving(false);
    }
  }

  async function deleteMember(member: Member) {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${member.name}? This action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      const response = await fetch(
        `${API}/members/${member.member_id}`,
        { method: "DELETE" }
      );

      if (!response.ok) {
        const result = await response.json().catch(() => null);
        throw new Error(result?.detail || "Could not delete member.");
      }

      if (selectedMember?.member_id === member.member_id) {
        setMemberModal(null);
        setSelectedMember(null);
      }

      await loadData();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not delete member."
      );
    }
  }

  // EMPLOYEE FUNCTIONS

  function openAddEmployee() {
    setSelectedEmployee(null);
    setEmployeeForm(emptyEmployeeForm);
    setEmployeeFormError("");
    setEmployeeModal("add");
  }

  function openEditEmployee(employee: Employee) {
    setSelectedEmployee(employee);

    setEmployeeForm({
      name: employee.name,
      address: employee.address ?? "",
      phone: employee.phone ?? "",
      dob: employee.dob ?? "",
    });

    setEmployeeFormError("");
    setEmployeeModal("edit");
  }

  function openViewEmployee(employee: Employee) {
    setSelectedEmployee(employee);
    setEmployeeModal("view");
  }

  function closeEmployeeModal() {
    if (employeeSaving) return;

    setEmployeeModal(null);
    setSelectedEmployee(null);
    setEmployeeFormError("");
  }

  async function saveEmployee(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setEmployeeSaving(true);
    setEmployeeFormError("");

    const payload = {
      name: employeeForm.name.trim(),
      address: employeeForm.address.trim() || null,
      phone: employeeForm.phone.trim() || null,
      dob: employeeForm.dob || null,
    };

    try {
      const isEditing = employeeModal === "edit";

      const url = isEditing
        ? `${API}/employees/${selectedEmployee?.employee_id}`
        : `${API}/employees/`;

      const response = await fetch(url, {
        method: isEditing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const result = await response.json().catch(() => null);

        throw new Error(
          result?.detail
            ? typeof result.detail === "string"
              ? result.detail
              : JSON.stringify(result.detail)
            : "Could not save employee."
        );
      }

      await loadData();

      setEmployeeModal(null);
      setSelectedEmployee(null);
    } catch (err) {
      setEmployeeFormError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setEmployeeSaving(false);
    }
  }

  async function deleteEmployee(employee: Employee) {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${employee.name}? This action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      const response = await fetch(
        `${API}/employees/${employee.employee_id}`,
        { method: "DELETE" }
      );

      if (!response.ok) {
        const result = await response.json().catch(() => null);
        throw new Error(result?.detail || "Could not delete employee.");
      }

      setEmployeeModal(null);
      setSelectedEmployee(null);

      await loadData();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not delete employee."
      );
    }
  }

  // SEARCH FILTERS

  const filteredMembers = members.filter((member) =>
    [
      member.name,
      String(member.member_id),
      member.phone ?? "",
      member.membership_type ?? "",
    ]
      .join(" ")
      .toLowerCase()
      .includes(memberSearch.toLowerCase())
  );

  const filteredEmployees = employees.filter((employee) =>
    [
      employee.name,
      String(employee.employee_id),
      employee.phone ?? "",
    ]
      .join(" ")
      .toLowerCase()
      .includes(employeeSearch.toLowerCase())
  );

  // NAVIGATION

  const navigation = [
    { name: "Dashboard", icon: Activity },
    { name: "Members", icon: Users },
    { name: "Employees", icon: UserRound },
    { name: "Inventory", icon: Package },
    { name: "Vendors", icon: Truck },
    { name: "Purchases", icon: ShoppingCart },
    { name: "Vendor Orders", icon: ClipboardList },
  ];

  // PAGE LAYOUT

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">
            <Activity size={24} />
          </div>

          <div>
            <h2>Fit4Life</h2>
            <span>GYM MANAGEMENT</span>
          </div>
        </div>

        <div className="nav-label">MENU</div>

        <nav>
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                className={
                  activePage === item.name
                    ? "nav-item active"
                    : "nav-item"
                }
                onClick={() => setActivePage(item.name)}
              >
                <Icon size={19} />
                {item.name}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <Activity size={17} />
          <span>Fit4Life Management System</span>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div>
            <span className="breadcrumb">FIT4LIFE /</span>
            <strong>{activePage}</strong>
          </div>

          <div className="admin">
            <div className="avatar">A</div>
            <span>Administrator</span>
          </div>
        </header>

        <section className="content">
          <div className="page-heading">
            <div>
              <h1>{activePage}</h1>
              <p>Manage your gym operations in one place.</p>
            </div>

            <button className="refresh" onClick={loadData}>
              ↻ Refresh Data
            </button>
          </div>

          {loading ? (
            <p>Loading Fit4Life data...</p>
          ) : error ? (
            <div className="error">{error}</div>
          ) : (
            <>
              {/* DASHBOARD */}

              {activePage === "Dashboard" && (
                <>
                  <div className="stats">
                    <StatCard
                      title="Total Members"
                      value={members.length}
                      icon={<Users />}
                    />

                    <StatCard
                      title="Employees"
                      value={employees.length}
                      icon={<UserRound />}
                    />

                    <StatCard
                      title="Inventory Items"
                      value={items.length}
                      icon={<Package />}
                    />

                    <StatCard
                      title="Vendors"
                      value={vendors.length}
                      icon={<Truck />}
                    />
                  </div>

                  <div className="panel">
                    <div className="panel-heading">
                      <h2>Recent Members</h2>

                      <button onClick={() => setActivePage("Members")}>
                        View All
                      </button>
                    </div>

                    <MemberTable
                      members={members.slice(-5).reverse()}
                      onView={openViewMember}
                    />
                  </div>
                </>
              )}

              {/* MEMBERS */}

              {activePage === "Members" && (
                <div className="panel">
                  <div className="panel-heading member-toolbar">
                    <div>
                      <h2>Member Directory</h2>
                      <span>{members.length} members</span>
                    </div>

                    <button
                      className="primary-button"
                      onClick={openAddMember}
                    >
                      <Plus size={17} />
                      Add Member
                    </button>
                  </div>

                  <div className="member-search">
                    <Search size={18} />

                    <input
                      type="text"
                      placeholder="Search members by name, ID, phone, or membership..."
                      value={memberSearch}
                      onChange={(e) => setMemberSearch(e.target.value)}
                    />
                  </div>

                  <MemberTable
                    members={filteredMembers}
                    onView={openViewMember}
                    onEdit={openEditMember}
                    onDelete={deleteMember}
                    showActions
                  />
                </div>
              )}

              {/* EMPLOYEES */}

              {activePage === "Employees" && (
                <div className="panel">
                  <div className="panel-heading member-toolbar">
                    <div>
                      <h2>Employee Directory</h2>
                      <span>{employees.length} employees</span>
                    </div>

                    <button
                      className="primary-button"
                      onClick={openAddEmployee}
                    >
                      <Plus size={17} />
                      Add Employee
                    </button>
                  </div>

                  <div className="member-search">
                    <Search size={18} />

                    <input
                      type="text"
                      placeholder="Search employees by name, ID, or phone..."
                      value={employeeSearch}
                      onChange={(e) => setEmployeeSearch(e.target.value)}
                    />
                  </div>

                  <EmployeeTable
                    employees={filteredEmployees}
                    onView={openViewEmployee}
                    onEdit={openEditEmployee}
                    onDelete={deleteEmployee}
                    showActions
                  />
                </div>
              )}

              {/* INVENTORY */}

              {activePage === "Inventory" && (
                <DataPanel
                  title="Inventory"
                  headers={["Item Number", "Quantity", "Next Order"]}
                  rows={items.map((item) => [
                    item.item_number,
                    item.quantity ?? "—",
                    item.date_next_order ?? "—",
                  ])}
                />
              )}

              {/* VENDORS */}

              {activePage === "Vendors" && (
                <DataPanel
                  title="Vendor Directory"
                  headers={["Vendor Name", "Phone"]}
                  rows={vendors.map((vendor) => [
                    vendor.vendor_name,
                    vendor.phone_number ?? "—",
                  ])}
                />
              )}

              {/* PURCHASES */}

              {activePage === "Purchases" && (
                <DataPanel
                  title="Purchase Records"
                  headers={[
                    "Member ID",
                    "Item Number",
                    "Purchase Date",
                    "Quantity",
                  ]}
                  rows={[]}
                />
              )}

              {/* VENDOR ORDERS */}

              {activePage === "Vendor Orders" && (
                <DataPanel
                  title="Vendor Orders"
                  headers={[
                    "Order Number",
                    "Item Number",
                    "Vendor",
                    "Quantity",
                  ]}
                  rows={[]}
                />
              )}
            </>
          )}
        </section>
      </main>

      {/* MEMBER MODAL */}

      {memberModal && (
        <div
          className="modal-overlay"
          onMouseDown={closeMemberModal}
        >
          <div
            className="member-modal"
            onMouseDown={(e) => e.stopPropagation()}
          >
            <div className="modal-heading">
              <div>
                <h2>
                  {memberModal === "add"
                    ? "Add New Member"
                    : memberModal === "edit"
                      ? "Edit Member"
                      : "Member Details"}
                </h2>

                <p>
                  {memberModal === "view"
                    ? `Member #${selectedMember?.member_id}`
                    : "Enter the member's information below."}
                </p>
              </div>

              <button
                className="icon-button"
                onClick={closeMemberModal}
              >
                <X size={20} />
              </button>
            </div>

            {memberModal === "view" && selectedMember ? (
              <>
                <div className="detail-grid">
                  <Detail
                    label="Full Name"
                    value={selectedMember.name}
                  />

                  <Detail
                    label="Member ID"
                    value={`#${selectedMember.member_id}`}
                  />

                  <Detail
                    label="Membership Type"
                    value={selectedMember.membership_type}
                  />

                  <Detail
                    label="Phone"
                    value={selectedMember.phone}
                  />

                  <Detail
                    label="Address"
                    value={selectedMember.address}
                  />

                  <Detail
                    label="Date of Birth"
                    value={selectedMember.dob}
                  />

                  <Detail
                    label="Gender"
                    value={selectedMember.gender}
                  />

                  <Detail
                    label="Join Date"
                    value={selectedMember.join_date}
                  />
                </div>

                <div className="modal-actions">
                  <button
                    className="secondary-button"
                    onClick={closeMemberModal}
                  >
                    Close
                  </button>

                  <button
                    className="primary-button"
                    onClick={() => openEditMember(selectedMember)}
                  >
                    <Pencil size={16} />
                    Edit Member
                  </button>
                </div>
              </>
            ) : (
              <form onSubmit={saveMember}>
                <div className="member-form-grid">
                  <FormField label="Full Name *">
                    <input
                      required
                      value={memberForm.name}
                      onChange={(e) =>
                        setMemberForm({
                          ...memberForm,
                          name: e.target.value,
                        })
                      }
                      placeholder="Enter full name"
                    />
                  </FormField>

                  <FormField label="Phone Number">
                    <input
                      value={memberForm.phone}
                      onChange={(e) =>
                        setMemberForm({
                          ...memberForm,
                          phone: e.target.value,
                        })
                      }
                      placeholder="Enter phone number"
                    />
                  </FormField>

                  <FormField label="Address">
                    <input
                      value={memberForm.address}
                      onChange={(e) =>
                        setMemberForm({
                          ...memberForm,
                          address: e.target.value,
                        })
                      }
                      placeholder="Enter address"
                    />
                  </FormField>

                  <FormField label="Date of Birth">
                    <input
                      type="date"
                      value={memberForm.dob}
                      onChange={(e) =>
                        setMemberForm({
                          ...memberForm,
                          dob: e.target.value,
                        })
                      }
                    />
                  </FormField>

                  <FormField label="Join Date">
                    <input
                      type="date"
                      value={memberForm.join_date}
                      onChange={(e) =>
                        setMemberForm({
                          ...memberForm,
                          join_date: e.target.value,
                        })
                      }
                    />
                  </FormField>

                  <FormField label="Gender">
                    <select
                      value={memberForm.gender}
                      onChange={(e) =>
                        setMemberForm({
                          ...memberForm,
                          gender: e.target.value,
                        })
                      }
                    >
                      <option value="">Select gender</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                      <option value="Prefer not to say">
                        Prefer not to say
                      </option>
                    </select>
                  </FormField>

                  <FormField label="Membership Type">
                    <select
                      value={memberForm.membership_type}
                      onChange={(e) =>
                        setMemberForm({
                          ...memberForm,
                          membership_type: e.target.value,
                        })
                      }
                    >
                      <option value="">Select membership</option>
                      <option value="Basic">Basic</option>
                      <option value="Standard">Standard</option>
                      <option value="Premium">Premium</option>
                      <option value="Family">Family</option>
                    </select>
                  </FormField>
                </div>

                {memberFormError && (
                  <div className="form-error">{memberFormError}</div>
                )}

                <div className="modal-actions">
                  <button
                    type="button"
                    className="secondary-button"
                    onClick={closeMemberModal}
                    disabled={memberSaving}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="primary-button"
                    disabled={memberSaving}
                  >
                    {memberSaving
                      ? "Saving..."
                      : memberModal === "edit"
                        ? "Save Changes"
                        : "Create Member"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* EMPLOYEE MODAL */}

      {employeeModal && (
        <div
          className="modal-overlay"
          onMouseDown={closeEmployeeModal}
        >
          <div
            className="member-modal"
            onMouseDown={(e) => e.stopPropagation()}
          >
            <div className="modal-heading">
              <div>
                <h2>
                  {employeeModal === "add"
                    ? "Add New Employee"
                    : employeeModal === "edit"
                      ? "Edit Employee"
                      : "Employee Details"}
                </h2>

                <p>
                  {employeeModal === "view"
                    ? `Employee #${selectedEmployee?.employee_id}`
                    : "Enter the employee's information below."}
                </p>
              </div>

              <button
                className="icon-button"
                onClick={closeEmployeeModal}
              >
                <X size={20} />
              </button>
            </div>

            {employeeModal === "view" && selectedEmployee ? (
              <>
                <div className="detail-grid">
                  <Detail
                    label="Full Name"
                    value={selectedEmployee.name}
                  />

                  <Detail
                    label="Employee ID"
                    value={`#${selectedEmployee.employee_id}`}
                  />

                  <Detail
                    label="Person ID"
                    value={`#${selectedEmployee.person_id}`}
                  />

                  <Detail
                    label="Phone"
                    value={selectedEmployee.phone}
                  />

                  <Detail
                    label="Address"
                    value={selectedEmployee.address}
                  />

                  <Detail
                    label="Date of Birth"
                    value={selectedEmployee.dob}
                  />
                </div>

                <div className="modal-actions">
                  <button
                    className="secondary-button"
                    onClick={closeEmployeeModal}
                  >
                    Close
                  </button>

                  <button
                    className="primary-button"
                    onClick={() => openEditEmployee(selectedEmployee)}
                  >
                    <Pencil size={16} />
                    Edit Employee
                  </button>
                </div>
              </>
            ) : (
              <form onSubmit={saveEmployee}>
                <div className="member-form-grid">
                  <FormField label="Full Name *">
                    <input
                      required
                      value={employeeForm.name}
                      onChange={(e) =>
                        setEmployeeForm({
                          ...employeeForm,
                          name: e.target.value,
                        })
                      }
                      placeholder="Enter full name"
                    />
                  </FormField>

                  <FormField label="Phone Number">
                    <input
                      value={employeeForm.phone}
                      onChange={(e) =>
                        setEmployeeForm({
                          ...employeeForm,
                          phone: e.target.value,
                        })
                      }
                      placeholder="Enter phone number"
                    />
                  </FormField>

                  <FormField label="Address">
                    <input
                      value={employeeForm.address}
                      onChange={(e) =>
                        setEmployeeForm({
                          ...employeeForm,
                          address: e.target.value,
                        })
                      }
                      placeholder="Enter address"
                    />
                  </FormField>

                  <FormField label="Date of Birth">
                    <input
                      type="date"
                      value={employeeForm.dob}
                      onChange={(e) =>
                        setEmployeeForm({
                          ...employeeForm,
                          dob: e.target.value,
                        })
                      }
                    />
                  </FormField>
                </div>

                {employeeFormError && (
                  <div className="form-error">
                    {employeeFormError}
                  </div>
                )}

                <div className="modal-actions">
                  <button
                    type="button"
                    className="secondary-button"
                    onClick={closeEmployeeModal}
                    disabled={employeeSaving}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="primary-button"
                    disabled={employeeSaving}
                  >
                    {employeeSaving
                      ? "Saving..."
                      : employeeModal === "edit"
                        ? "Save Changes"
                        : "Create Employee"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// DASHBOARD STAT CARD

function StatCard({
  title,
  value,
  icon,
}: {
  title: string;
  value: number;
  icon: ReactNode;
}) {
  return (
    <div className="stat-card">
      <div className="stat-icon">{icon}</div>
      <span>{title}</span>
      <h2>{value}</h2>
    </div>
  );
}

// MEMBER TABLE

function MemberTable({
  members,
  onView,
  onEdit,
  onDelete,
  showActions = false,
}: {
  members: Member[];
  onView: (member: Member) => void;
  onEdit?: (member: Member) => void;
  onDelete?: (member: Member) => void;
  showActions?: boolean;
}) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Member ID</th>
            <th>Name</th>
            <th>Membership</th>
            <th>Join Date</th>
            <th>Phone</th>
            {showActions && <th>Actions</th>}
          </tr>
        </thead>

        <tbody>
          {members.map((member) => (
            <tr key={member.member_id}>
              <td>#{member.member_id}</td>
              <td>{member.name}</td>

              <td>
                <span className="membership">
                  {member.membership_type ?? "Standard"}
                </span>
              </td>

              <td>{member.join_date ?? "—"}</td>
              <td>{member.phone ?? "—"}</td>

              {showActions && (
                <td>
                  <div className="row-actions">
                    <button
                      title="View member"
                      onClick={() => onView(member)}
                    >
                      <Eye size={17} />
                    </button>

                    <button
                      title="Edit member"
                      onClick={() => onEdit?.(member)}
                    >
                      <Pencil size={17} />
                    </button>

                    <button
                      title="Delete member"
                      className="delete-action"
                      onClick={() => onDelete?.(member)}
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </td>
              )}
            </tr>
          ))}

          {members.length === 0 && (
            <tr>
              <td colSpan={showActions ? 6 : 5}>
                No members found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

// EMPLOYEE TABLE

function EmployeeTable({
  employees,
  onView,
  onEdit,
  onDelete,
  showActions = false,
}: {
  employees: Employee[];
  onView: (employee: Employee) => void;
  onEdit?: (employee: Employee) => void;
  onDelete?: (employee: Employee) => void;
  showActions?: boolean;
}) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Employee ID</th>
            <th>Name</th>
            <th>Phone</th>
            <th>Address</th>
            {showActions && <th>Actions</th>}
          </tr>
        </thead>

        <tbody>
          {employees.map((employee) => (
            <tr key={employee.employee_id}>
              <td>#{employee.employee_id}</td>
              <td>{employee.name}</td>
              <td>{employee.phone ?? "—"}</td>
              <td>{employee.address ?? "—"}</td>

              {showActions && (
                <td>
                  <div className="row-actions">
                    <button
                      title="View employee"
                      onClick={() => onView(employee)}
                    >
                      <Eye size={17} />
                    </button>

                    <button
                      title="Edit employee"
                      onClick={() => onEdit?.(employee)}
                    >
                      <Pencil size={17} />
                    </button>

                    <button
                      title="Delete employee"
                      className="delete-action"
                      onClick={() => onDelete?.(employee)}
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </td>
              )}
            </tr>
          ))}

          {employees.length === 0 && (
            <tr>
              <td colSpan={showActions ? 5 : 4}>
                No employees found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

// FORM FIELD

function FormField({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <label className="form-field">
      <span>{label}</span>
      {children}
    </label>
  );
}

// DETAILS FIELD

function Detail({
  label,
  value,
}: {
  label: string;
  value: string | null | undefined;
}) {
  return (
    <div className="detail-item">
      <span>{label}</span>
      <strong>{value || "—"}</strong>
    </div>
  );
}

// GENERAL DATA TABLE

function DataPanel({
  title,
  headers,
  rows,
}: {
  title: string;
  headers: string[];
  rows: (string | number)[][];
}) {
  return (
    <div className="panel">
      <div className="panel-heading">
        <h2>{title}</h2>
        <span>{rows.length} records</span>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              {headers.map((header) => (
                <th key={header}>{header}</th>
              ))}
            </tr>
          </thead>

          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={headers.length}>
                  No records available yet.
                </td>
              </tr>
            ) : (
              rows.map((row, i) => (
                <tr key={i}>
                  {row.map((cell, j) => (
                    <td key={j}>{cell}</td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default App;
