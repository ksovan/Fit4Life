import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  Activity,
  ClipboardList,
  Eye,
  Package,
  Pencil,
  Plus,
  Search,
  ShoppingCart,
  Trash2,
  Truck,
  UserRound,
  Users,
  X,
} from "lucide-react";
import "./App.css";
import "./index.css";

// =============================================================================
// 1. TYPES AND CONFIGURATION
// =============================================================================

const API = "http://127.0.0.1:8000";
const today = new Date().toLocaleDateString("en-CA");

type SelectOption = {
  value: string;
  label: string;
};

type Field = {
  key: string;
  label: string;
  type?: "text" | "date" | "number" | "select";
  required?: boolean;
  options?: () => SelectOption[];
};

type Column = {
  key: string;
  label: string;
};

type TableConfig = {
  title: string;
  endpoint: string;
  id: string;
  fields: Field[];
  columns: Column[];
};

type RecordData = Record<string, any>;

type PageName =
  | "Dashboard"
  | "Members"
  | "Employees"
  | "Inventory"
  | "Vendors"
  | "Purchases"
  | "Vendor Orders";

type ModalMode = "add" | "edit" | "view" | null;

type AppData = Record<string, RecordData[]>;

// =============================================================================
// 2. PAGE CONFIGURATIONS
// =============================================================================

const configs: Record<Exclude<PageName, "Dashboard">, TableConfig> = {
  Members: {
    title: "Members",
    endpoint: "/members/",
    id: "member_id",
    fields: [
      { key: "name", label: "Full Name", required: true },
      { key: "address", label: "Address" },
      { key: "phone", label: "Phone" },
      { key: "dob", label: "Date of Birth", type: "date" },
      { key: "join_date", label: "Join Date", type: "date" },
      {
        key: "gender",
        label: "Gender",
        type: "select",
        options: () =>
          ["Male", "Female", "Other", "Prefer not to say"].map((value) => ({
            value,
            label: value,
          })),
      },
      {
        key: "membership_type",
        label: "Membership Type",
        type: "select",
        options: () =>
          ["Basic", "Standard", "Premium", "Family"].map((value) => ({
            value,
            label: value,
          })),
      },
    ],
    columns: [
      { key: "member_id", label: "ID" },
      { key: "name", label: "Name" },
      { key: "membership_type", label: "Membership" },
      { key: "join_date", label: "Join Date" },
      { key: "phone", label: "Phone" },
    ],
  },

  Employees: {
    title: "Employees",
    endpoint: "/employees/",
    id: "employee_id",
    fields: [
      { key: "name", label: "Full Name", required: true },
      { key: "address", label: "Address" },
      { key: "phone", label: "Phone" },
      { key: "dob", label: "Date of Birth", type: "date" },
    ],
    columns: [
      { key: "employee_id", label: "ID" },
      { key: "name", label: "Name" },
      { key: "phone", label: "Phone" },
      { key: "address", label: "Address" },
    ],
  },

  Inventory: {
    title: "Inventory",
    endpoint: "/items/",
    id: "item_number",
    fields: [
      { key: "quantity", label: "Quantity", type: "number", required: true },
      { key: "date_next_order", label: "Next Order Date", type: "date" },
    ],
    columns: [
      { key: "item_number", label: "Item Number" },
      { key: "quantity", label: "Quantity" },
      { key: "date_next_order", label: "Next Order Date" },
    ],
  },

  Vendors: {
    title: "Vendors",
    endpoint: "/vendors/",
    id: "vendor_name",
    fields: [
      { key: "vendor_name", label: "Vendor Name", required: true },
      { key: "address", label: "Address" },
      { key: "phone_number", label: "Phone Number" },
    ],
    columns: [
      { key: "vendor_name", label: "Vendor Name" },
      { key: "address", label: "Address" },
      { key: "phone_number", label: "Phone" },
    ],
  },

  Purchases: {
    title: "Purchases",
    endpoint: "/purchases/",
    id: "purchase_key",
    fields: [
      { key: "member_id", label: "Member", type: "select", required: true },
      {
        key: "item_number",
        label: "Inventory Item",
        type: "select",
        required: true,
      },
      {
        key: "date_of_purchase",
        label: "Purchase Date",
        type: "date",
        required: true,
      },
      { key: "employee_id", label: "Employee", type: "select" },
      { key: "quantity", label: "Quantity", type: "number", required: true },
    ],
    columns: [
      { key: "member_id", label: "Member ID" },
      { key: "item_number", label: "Item #" },
      { key: "date_of_purchase", label: "Date" },
      { key: "employee_id", label: "Employee ID" },
      { key: "quantity", label: "Quantity" },
    ],
  },

  "Vendor Orders": {
    title: "Vendor Orders",
    endpoint: "/vendor-orders/",
    id: "order_number",
    fields: [
      {
        key: "item_number",
        label: "Inventory Item",
        type: "select",
        required: true,
      },
      {
        key: "employee_id",
        label: "Employee",
        type: "select",
        required: true,
      },
      {
        key: "vendor_name",
        label: "Vendor",
        type: "select",
        required: true,
      },
      { key: "order_date", label: "Order Date", type: "date" },
      {
        key: "quantity_ordered",
        label: "Quantity Ordered",
        type: "number",
        required: true,
      },
    ],
    columns: [
      { key: "order_number", label: "Order #" },
      { key: "item_number", label: "Item #" },
      { key: "vendor_name", label: "Vendor" },
      { key: "employee_id", label: "Employee ID" },
      { key: "order_date", label: "Order Date" },
      { key: "quantity_ordered", label: "Quantity" },
    ],
  },
};

// =============================================================================
// 3. NAVIGATION
// =============================================================================

const navigation = [
  { name: "Dashboard", icon: Activity },
  { name: "Members", icon: Users },
  { name: "Employees", icon: UserRound },
  { name: "Inventory", icon: Package },
  { name: "Vendors", icon: Truck },
  { name: "Purchases", icon: ShoppingCart },
  { name: "Vendor Orders", icon: ClipboardList },
] as const;

// =============================================================================
// 4. UTILITY FUNCTIONS
// =============================================================================

function createBlankForm(config: TableConfig): RecordData {
  return Object.fromEntries(
    config.fields.map((field) => [
      field.key,
      ["join_date", "date_of_purchase", "order_date"].includes(field.key)
        ? today
        : "",
    ]),
  );
}

function displayValue(value: unknown): string {
  return value === null || value === undefined || value === ""
    ? "—"
    : String(value);
}

function getPurchaseKey(record: RecordData): string {
  return `${record.member_id}|${record.item_number}|${record.date_of_purchase}`;
}

function getRecordLabel(page: Exclude<PageName, "Dashboard">): string {
  if (page === "Inventory") return "Item";
  if (page === "Vendor Orders") return "Vendor Order";
  return page.slice(0, -1);
}

// =============================================================================
// 5. API HELPER
// =============================================================================

async function apiRequest(url: string, options?: RequestInit) {
  const response = await fetch(`${API}${url}`, options);

  if (!response.ok) {
    const body = await response.json().catch(() => null);
    const detail = body?.detail;

    const message = detail
      ? typeof detail === "string"
        ? detail
        : JSON.stringify(detail)
      : `Request failed (${response.status})`;

    throw new Error(message);
  }

  if (response.status === 204) return null;

  return response.json();
}

// =============================================================================
// 6. MAIN APPLICATION
// =============================================================================

export default function App() {
  // Application state
  const [page, setPage] = useState<PageName>("Dashboard");
  const [data, setData] = useState<AppData>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  // Modal and form state
  const [modal, setModal] = useState<ModalMode>(null);
  const [selected, setSelected] = useState<RecordData | null>(null);
  const [form, setForm] = useState<RecordData>({});
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const config = page === "Dashboard" ? undefined : configs[page];
  const rows = page === "Dashboard" ? [] : data[page] ?? [];

  // ---------------------------------------------------------------------------
  // Load data from backend
  // ---------------------------------------------------------------------------

  async function loadData() {
    setError("");

    try {
      const entries = await Promise.all(
        Object.entries(configs).map(async ([name, pageConfig]) => [
          name,
          await apiRequest(pageConfig.endpoint),
        ] as const),
      );

      setData(Object.fromEntries(entries));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load data.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadData();
  }, []);

  // ---------------------------------------------------------------------------
  // Search
  // ---------------------------------------------------------------------------

  const filteredRows = useMemo(
    () =>
      rows.filter((row) =>
        JSON.stringify(row).toLowerCase().includes(search.toLowerCase()),
      ),
    [rows, search],
  );

  // ---------------------------------------------------------------------------
  // Navigation
  // ---------------------------------------------------------------------------

  function navigateTo(nextPage: PageName) {
    setPage(nextPage);
    setSearch("");
    setError("");
    setModal(null);
  }

  // ---------------------------------------------------------------------------
  // Modal handlers
  // ---------------------------------------------------------------------------

  function openAdd() {
    if (!config) return;

    setSelected(null);
    setForm(createBlankForm(config));
    setFormError("");
    setModal("add");
  }

  function openView(
    record: RecordData,
    recordPage: Exclude<PageName, "Dashboard"> = page as Exclude<
      PageName,
      "Dashboard"
    >,
  ) {
    if (page === "Dashboard") setPage(recordPage);

    setSelected(record);
    setModal("view");
  }

  function openEdit(record: RecordData) {
    if (!config) return;

    setSelected(record);

    setForm(
      Object.fromEntries(
        config.fields.map((field) => [
          field.key,
          record[field.key] === null || record[field.key] === undefined
            ? ""
            : String(record[field.key]),
        ]),
      ),
    );

    setFormError("");
    setModal("edit");
  }

  function closeModal() {
    if (!saving) setModal(null);
  }

  // ---------------------------------------------------------------------------
  // Record identifiers
  // ---------------------------------------------------------------------------

  function getRowId(record: RecordData): string {
    if (!config) return "";

    if (page === "Purchases") {
      return `${record.member_id}/${record.item_number}/${record.date_of_purchase}`;
    }

    return encodeURIComponent(String(record[config.id]));
  }

  // ---------------------------------------------------------------------------
  // Create and update records
  // ---------------------------------------------------------------------------

  async function saveRecord(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!config) return;

    setSaving(true);
    setFormError("");

    const payload: RecordData = {};

    for (const field of config.fields) {
      const value = form[field.key];

      payload[field.key] =
        value === "" || value === undefined
          ? null
          : field.type === "number"
            ? Number(value)
            : value;
    }

    if (page === "Members" && !payload.join_date) {
      payload.join_date = today;
    }

    try {
      const isEditing = modal === "edit";

      const url = isEditing
        ? `${config.endpoint}${getRowId(selected!)}`
        : config.endpoint;

      await apiRequest(url, {
        method: isEditing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      setModal(null);
      await loadData();
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Could not save record.",
      );
    } finally {
      setSaving(false);
    }
  }

  // ---------------------------------------------------------------------------
  // Delete records
  // ---------------------------------------------------------------------------

  async function deleteRecord(record: RecordData) {
    if (!config) return;

    const label =
      page === "Purchases"
        ? `purchase for member ${record.member_id}`
        : `${page} record`;

    if (!window.confirm(`Delete this ${label}? This cannot be undone.`)) {
      return;
    }

    try {
      await apiRequest(`${config.endpoint}${getRowId(record)}`, {
        method: "DELETE",
      });

      await loadData();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not delete record.",
      );
    }
  }

  // ---------------------------------------------------------------------------
  // Dropdown relationship data
  // ---------------------------------------------------------------------------

  function getLookupOptions(fieldKey: string): SelectOption[] {
    if (fieldKey === "member_id") {
      return (data.Members ?? []).map((record) => ({
        value: String(record.member_id),
        label: `#${record.member_id} — ${record.name}`,
      }));
    }

    if (fieldKey === "employee_id") {
      return (data.Employees ?? []).map((record) => ({
        value: String(record.employee_id),
        label: `#${record.employee_id} — ${record.name}`,
      }));
    }

    if (fieldKey === "item_number") {
      return (data.Inventory ?? []).map((record) => ({
        value: String(record.item_number),
        label: `Item #${record.item_number} (qty: ${record.quantity ?? "—"})`,
      }));
    }

    if (fieldKey === "vendor_name") {
      return (data.Vendors ?? []).map((record) => ({
        value: record.vendor_name,
        label: record.vendor_name,
      }));
    }

    return [];
  }

  const getCount = (name: string) => (data[name] ?? []).length;

  // ---------------------------------------------------------------------------
  // Application rendering
  // ---------------------------------------------------------------------------

  return (
    <div className="app">
      <Sidebar currentPage={page} onNavigate={navigateTo} />

      <main className="main">
        <Header page={page} />

        <section className="content">
          <PageHeading page={page} onRefresh={() => void loadData()} />

          {loading ? (
            <p>Loading Fit4Life data...</p>
          ) : error ? (
            <div className="error">{error}</div>
          ) : page === "Dashboard" ? (
            <Dashboard
              counts={{
                members: getCount("Members"),
                employees: getCount("Employees"),
                inventory: getCount("Inventory"),
                vendors: getCount("Vendors"),
              }}
              recentMembers={(data.Members ?? []).slice(-5).reverse()}
              onViewMember={(record) => openView(record, "Members")}
              onViewAll={() => navigateTo("Members")}
            />
          ) : config ? (
            <DirectoryPage
              page={page}
              config={config}
              rows={rows}
              filteredRows={filteredRows}
              search={search}
              onSearch={setSearch}
              onAdd={openAdd}
              onView={openView}
              onEdit={openEdit}
              onDelete={deleteRecord}
            />
          ) : null}
        </section>
      </main>

      {modal && config && (
        <RecordModal
          page={page as Exclude<PageName, "Dashboard">}
          config={config}
          mode={modal}
          selected={selected}
          form={form}
          saving={saving}
          formError={formError}
          onClose={closeModal}
          onEdit={openEdit}
          onSave={saveRecord}
          onFormChange={setForm}
          getLookupOptions={getLookupOptions}
        />
      )}
    </div>
  );
}

// =============================================================================
// 7. LAYOUT COMPONENTS
// =============================================================================

function Sidebar({
  currentPage,
  onNavigate,
}: {
  currentPage: PageName;
  onNavigate: (page: PageName) => void;
}) {
  return (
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
        {navigation.map(({ name, icon: Icon }) => (
          <button
            key={name}
            className={`nav-item ${currentPage === name ? "active" : ""}`}
            onClick={() => onNavigate(name)}
          >
            <Icon size={19} />
            {name}
          </button>
        ))}
      </nav>

      <div className="sidebar-footer">
        <Activity size={17} />
        <span>Fit4Life Management System</span>
      </div>
    </aside>
  );
}

function Header({ page }: { page: PageName }) {
  return (
    <header className="topbar">
      <div>
        <span className="breadcrumb">FIT4LIFE /</span>
        <strong>{page}</strong>
      </div>

      <div className="admin">
        <div className="avatar">A</div>
        <span>Administrator</span>
      </div>
    </header>
  );
}

function PageHeading({
  page,
  onRefresh,
}: {
  page: PageName;
  onRefresh: () => void;
}) {
  return (
    <div className="page-heading">
      <div>
        <h1>{page}</h1>
        <p>Manage your gym operations in one place.</p>
      </div>

      <button className="refresh" onClick={onRefresh}>
        ↻ Refresh Data
      </button>
    </div>
  );
}

// =============================================================================
// 8. DASHBOARD
// =============================================================================

function Dashboard({
  counts,
  recentMembers,
  onViewMember,
  onViewAll,
}: {
  counts: {
    members: number;
    employees: number;
    inventory: number;
    vendors: number;
  };
  recentMembers: RecordData[];
  onViewMember: (record: RecordData) => void;
  onViewAll: () => void;
}) {
  const stats = [
    { label: "Total Members", count: counts.members, icon: Users },
    { label: "Employees", count: counts.employees, icon: UserRound },
    { label: "Inventory Items", count: counts.inventory, icon: Package },
    { label: "Vendors", count: counts.vendors, icon: Truck },
  ];

  return (
    <>
      <div className="stats">
        {stats.map(({ label, count, icon: Icon }) => (
          <div className="stat-card" key={label}>
            <div className="stat-icon">
              <Icon />
            </div>

            <span>{label}</span>
            <h2>{count}</h2>
          </div>
        ))}
      </div>

      <div className="panel">
        <div className="panel-heading">
          <h2>Recent Members</h2>
          <button onClick={onViewAll}>View All</button>
        </div>

        <DataTable
          config={configs.Members}
          rows={recentMembers}
          onView={onViewMember}
        />
      </div>
    </>
  );
}

// =============================================================================
// 9. DIRECTORY PAGES
// =============================================================================

function DirectoryPage({
  page,
  config,
  rows,
  filteredRows,
  search,
  onSearch,
  onAdd,
  onView,
  onEdit,
  onDelete,
}: {
  page: Exclude<PageName, "Dashboard">;
  config: TableConfig;
  rows: RecordData[];
  filteredRows: RecordData[];
  search: string;
  onSearch: (value: string) => void;
  onAdd: () => void;
  onView: (record: RecordData) => void;
  onEdit: (record: RecordData) => void;
  onDelete: (record: RecordData) => void;
}) {
  return (
    <div className="panel">
      <div className="panel-heading member-toolbar">
        <div>
          <h2>{config.title} Directory</h2>
          <span>{rows.length} records</span>
        </div>

        <button className="primary-button" onClick={onAdd}>
          <Plus size={17} />
          Add {getRecordLabel(page)}
        </button>
      </div>

      <div className="member-search">
        <Search size={18} />

        <input
          placeholder={`Search ${page.toLowerCase()}...`}
          value={search}
          onChange={(event) => onSearch(event.target.value)}
        />
      </div>

      <DataTable
        config={config}
        rows={filteredRows}
        onView={onView}
        onEdit={onEdit}
        onDelete={onDelete}
        actions
      />
    </div>
  );
}

// =============================================================================
// 10. REUSABLE DATA TABLE
// =============================================================================

function DataTable({
  config,
  rows,
  onView,
  onEdit,
  onDelete,
  actions = false,
}: {
  config: TableConfig;
  rows: RecordData[];
  onView: (record: RecordData) => void;
  onEdit?: (record: RecordData) => void;
  onDelete?: (record: RecordData) => void;
  actions?: boolean;
}) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            {config.columns.map((column) => (
              <th key={column.key}>{column.label}</th>
            ))}

            {actions && <th>Actions</th>}
          </tr>
        </thead>

        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={config.columns.length + (actions ? 1 : 0)}>
                No records found.
              </td>
            </tr>
          ) : (
            rows.map((row, index) => (
              <tr
                key={
                  config.id === "purchase_key"
                    ? getPurchaseKey(row)
                    : String(row[config.id] ?? index)
                }
              >
                {config.columns.map((column) => (
                  <td key={column.key}>
                    {displayValue(row[column.key])}
                  </td>
                ))}

                {actions && (
                  <td>
                    <div className="row-actions">
                      <button
                        title="View"
                        onClick={() => onView(row)}
                      >
                        <Eye size={17} />
                      </button>

                      <button
                        title="Edit"
                        onClick={() => onEdit?.(row)}
                      >
                        <Pencil size={17} />
                      </button>

                      <button
                        title="Delete"
                        className="delete-action"
                        onClick={() => onDelete?.(row)}
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </td>
                )}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

// =============================================================================
// 11. ADD / EDIT / VIEW MODAL
// =============================================================================

function RecordModal({
  page,
  config,
  mode,
  selected,
  form,
  saving,
  formError,
  onClose,
  onEdit,
  onSave,
  onFormChange,
  getLookupOptions,
}: {
  page: Exclude<PageName, "Dashboard">;
  config: TableConfig;
  mode: Exclude<ModalMode, null>;
  selected: RecordData | null;
  form: RecordData;
  saving: boolean;
  formError: string;
  onClose: () => void;
  onEdit: (record: RecordData) => void;
  onSave: (event: FormEvent<HTMLFormElement>) => void;
  onFormChange: (form: RecordData) => void;
  getLookupOptions: (key: string) => SelectOption[];
}) {
  const recordLabel = getRecordLabel(page);

  const title =
    mode === "add"
      ? `Add ${recordLabel}`
      : mode === "edit"
        ? `Edit ${recordLabel}`
        : `${page} Details`;

  function updateField(key: string, value: string) {
    onFormChange({ ...form, [key]: value });
  }

  return (
    <div className="modal-overlay" onMouseDown={onClose}>
      <div
        className="member-modal"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="modal-heading">
          <div>
            <h2>{title}</h2>
            <p>
              {mode === "view"
                ? "Review this record."
                : "Enter the information below."}
            </p>
          </div>

          <button className="icon-button" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        {mode === "view" ? (
          <>
            <div className="detail-grid">
              {config.columns.map((column) => (
                <Detail
                  key={column.key}
                  label={column.label}
                  value={selected?.[column.key]}
                />
              ))}
            </div>

            <div className="modal-actions">
              <button
                className="secondary-button"
                onClick={onClose}
              >
                Close
              </button>

              <button
                className="primary-button"
                onClick={() => selected && onEdit(selected)}
              >
                <Pencil size={16} />
                Edit
              </button>
            </div>
          </>
        ) : (
          <form onSubmit={onSave}>
            <div className="member-form-grid">
              {config.fields.map((field) => {
                const options =
                  field.options?.() ?? getLookupOptions(field.key);

                return (
                  <label className="form-field" key={field.key}>
                    <span>
                      {field.label}
                      {field.required ? " *" : ""}
                    </span>

                    {field.type === "select" ? (
                      <select
                        required={field.required}
                        value={form[field.key] ?? ""}
                        onChange={(event) =>
                          updateField(field.key, event.target.value)
                        }
                      >
                        <option value="">
                          Select {field.label.toLowerCase()}
                        </option>

                        {options.map((option) => (
                          <option
                            key={option.value}
                            value={option.value}
                          >
                            {option.label}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <input
                        required={field.required}
                        type={field.type ?? "text"}
                        min={field.type === "number" ? 0 : undefined}
                        value={form[field.key] ?? ""}
                        onChange={(event) =>
                          updateField(field.key, event.target.value)
                        }
                      />
                    )}
                  </label>
                );
              })}
            </div>

            {formError && (
              <div className="form-error">{formError}</div>
            )}

            <div className="modal-actions">
              <button
                type="button"
                className="secondary-button"
                onClick={onClose}
                disabled={saving}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="primary-button"
                disabled={saving}
              >
                {saving
                  ? "Saving..."
                  : mode === "edit"
                    ? "Save Changes"
                    : "Create Record"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

// =============================================================================
// 12. DETAIL COMPONENT
// =============================================================================

function Detail({
  label,
  value,
}: {
  label: string;
  value: unknown;
}) {
  return (
    <div className="detail-item">
      <span>{label}</span>
      <strong>{displayValue(value)}</strong>
    </div>
  );
}