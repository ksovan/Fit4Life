import { useEffect, useState } from "react";
import {
  Users,
  UserRound,
  Package,
  Truck,
  ShoppingCart,
  ClipboardList,
  Activity,
} from "lucide-react";
import "./App.css";

const API = "http://127.0.0.1:8000";

type Member = {
  member_id: number;
  name: string;
  membership_type: string | null;
  join_date: string | null;
  phone: string | null;
};

type Item = {
  item_number: number;
  quantity: number | null;
  date_next_order: string | null;
};

type Employee = {
  employee_id: number;
  name: string;
};

type Vendor = {
  vendor_name: string;
  phone_number: string | null;
};

function App() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [members, setMembers] = useState<Member[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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

      if (![memberRes, itemRes, employeeRes, vendorRes].every((r) => r.ok)) {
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

  const navigation = [
    { name: "Dashboard", icon: Activity },
    { name: "Members", icon: Users },
    { name: "Employees", icon: UserRound },
    { name: "Inventory", icon: Package },
    { name: "Vendors", icon: Truck },
    { name: "Purchases", icon: ShoppingCart },
    { name: "Vendor Orders", icon: ClipboardList },
  ];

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
                className={activePage === item.name ? "nav-item active" : "nav-item"}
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
              {activePage === "Dashboard" && (
                <>
                  <div className="stats">
                    <StatCard title="Total Members" value={members.length} icon={<Users />} />
                    <StatCard title="Employees" value={employees.length} icon={<UserRound />} />
                    <StatCard title="Inventory Items" value={items.length} icon={<Package />} />
                    <StatCard title="Vendors" value={vendors.length} icon={<Truck />} />
                  </div>

                  <div className="panel">
                    <div className="panel-heading">
                      <h2>Recent Members</h2>
                      <button onClick={() => setActivePage("Members")}>
                        View All
                      </button>
                    </div>
                    <MemberTable members={members.slice(-5).reverse()} />
                  </div>
                </>
              )}

              {activePage === "Members" && (
                <div className="panel">
                  <div className="panel-heading">
                    <h2>Member Directory</h2>
                    <span>{members.length} members</span>
                  </div>
                  <MemberTable members={members} />
                </div>
              )}

              {activePage === "Employees" && (
                <DataPanel
                  title="Employee Directory"
                  headers={["Employee ID", "Name"]}
                  rows={employees.map((e) => [e.employee_id, e.name])}
                />
              )}

              {activePage === "Inventory" && (
                <DataPanel
                  title="Inventory"
                  headers={["Item Number", "Quantity", "Next Order"]}
                  rows={items.map((i) => [
                    i.item_number,
                    i.quantity ?? "—",
                    i.date_next_order ?? "—",
                  ])}
                />
              )}

              {activePage === "Vendors" && (
                <DataPanel
                  title="Vendor Directory"
                  headers={["Vendor Name", "Phone"]}
                  rows={vendors.map((v) => [
                    v.vendor_name,
                    v.phone_number ?? "—",
                  ])}
                />
              )}

              {activePage === "Purchases" && (
                <DataPanel
                  title="Purchase Records"
                  headers={["Member ID", "Item Number", "Purchase Date", "Quantity"]}
                  endpointRowsLabel="Purchase records"
                  rows={[]}
                />
              )}

              {activePage === "Vendor Orders" && (
                <DataPanel
                  title="Vendor Orders"
                  headers={["Order Number", "Item Number", "Vendor", "Quantity"]}
                  rows={[]}
                />
              )}
            </>
          )}
        </section>
      </main>
    </div>
  );
}

function StatCard({
  title,
  value,
  icon,
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
}) {
  return (
    <div className="stat-card">
      <div className="stat-icon">{icon}</div>
      <span>{title}</span>
      <h2>{value}</h2>
    </div>
  );
}

function MemberTable({ members }: { members: Member[] }) {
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
            </tr>
          ))}
          {members.length === 0 && (
            <tr>
              <td colSpan={5}>No members found.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

function DataPanel({
  title,
  headers,
  rows,
  endpointRowsLabel,
}: {
  title: string;
  headers: string[];
  rows: (string | number)[][];
  endpointRowsLabel?: string;
}) {
  return (
    <div className="panel">
      <div className="panel-heading">
        <h2>{title}</h2>
        <span>{rows.length} {endpointRowsLabel ?? "records"}</span>
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              {headers.map((header) => <th key={header}>{header}</th>)}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={headers.length}>No records available yet.</td>
              </tr>
            ) : (
              rows.map((row, i) => (
                <tr key={i}>
                  {row.map((cell, j) => <td key={j}>{cell}</td>)}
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