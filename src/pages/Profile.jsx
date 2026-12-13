import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FiPhone, FiTrash2, FiUser, FiUserPlus } from "react-icons/fi";
import MainLayout from "../layouts/mainlayout.jsx";
import {
  createContact,
  deleteContact,
  fetchContacts,
  getStoredUser,
} from "../services/safetyService.js";

function Profile() {
  const user = getStoredUser();
  const [contacts, setContacts] = useState([]);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [relationship, setRelationship] = useState("");
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");

  useEffect(() => {
    fetchContacts().then((res) => setContacts(res.contacts));
  }, []);

  async function addContact(e) {
    e.preventDefault();
    setSaving(true);
    setStatusMsg("");

    const res = await createContact({ name, phone, relationship });
    setContacts(res.contacts);
    setName("");
    setPhone("");
    setRelationship("");
    setStatusMsg(
      res.synced
        ? "Contact saved and synced with server."
        : "Contact saved locally on this device."
    );
    setSaving(false);
  }

  async function removeContact(id) {
    const res = await deleteContact(id);
    setContacts(res.contacts);
  }

  return (
    <MainLayout title="Contacts & Profile">
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: User Info + Add Contact Form */}
        <div className="space-y-6 lg:col-span-5">
          <section className="glass-card rounded-3xl p-6">
            <div className="flex items-center gap-3.5">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#f9dce8] to-[#ede7fb] text-[#c8507d]">
                <FiUser className="h-6 w-6" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-lg font-bold text-[#2a212f]">
                  {user?.name || "Guest Safety Profile"}
                </h2>
                <p className="text-xs text-[#7c7083]">
                  {user?.email || "Sign in to sync across devices"}
                </p>
              </div>
            </div>

            {!user && (
              <div className="mt-4 flex gap-2.5">
                <Link
                  to="/login"
                  className="rounded-xl bg-[#c8507d] px-4 py-2 text-xs font-semibold text-white hover:bg-[#b23f6a]"
                >
                  Sign In
                </Link>
                <Link
                  to="/signup"
                  className="rounded-xl border border-[#d4b8c6]/60 bg-white px-4 py-2 text-xs font-semibold text-[#2a212f]"
                >
                  Create Account
                </Link>
              </div>
            )}
          </section>

          <section className="glass-card rounded-3xl p-6">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#fdece2] text-[#b85a34]">
                <FiUserPlus className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-lg font-bold text-[#2a212f]">Add Emergency Contact</h2>
                <p className="text-xs text-[#7c7083]">People notified during SOS</p>
              </div>
            </div>

            <form onSubmit={addContact} className="mt-5 space-y-4">
              <div>
                <label htmlFor="contact-name" className="mb-1 block text-xs font-semibold text-[#2a212f]">
                  Contact Name
                </label>
                <input
                  id="contact-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter full name"
                  required
                  className="w-full rounded-xl border border-[#d4b8c6]/60 bg-white px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label htmlFor="contact-phone" className="mb-1 block text-xs font-semibold text-[#2a212f]">
                  Phone Number
                </label>
                <input
                  id="contact-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  required
                  pattern="[0-9+() -]{7,20}"
                  className="w-full rounded-xl border border-[#d4b8c6]/60 bg-white px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label htmlFor="contact-rel" className="mb-1 block text-xs font-semibold text-[#2a212f]">
                  Relationship
                </label>
                <input
                  id="contact-rel"
                  value={relationship}
                  onChange={(e) => setRelationship(e.target.value)}
                  placeholder="e.g. Mother, Sister, Friend"
                  className="w-full rounded-xl border border-[#d4b8c6]/60 bg-white px-3.5 py-2.5 text-sm"
                />
              </div>

              {statusMsg && (
                <p role="status" className="text-xs font-semibold text-[#2a6ea6]">
                  {statusMsg}
                </p>
              )}

              <button
                type="submit"
                disabled={saving}
                className="w-full rounded-xl bg-[#c8507d] py-3 text-sm font-semibold text-white hover:bg-[#b23f6a] disabled:opacity-50 transition-colors cursor-pointer"
              >
                {saving ? "Saving..." : "Add Trusted Contact"}
              </button>
            </form>
          </section>
        </div>

        {/* Right: Contacts List */}
        <div className="lg:col-span-7">
          <section className="glass-card rounded-3xl p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#2a212f]">
                Your Trusted Contacts ({contacts.length})
              </h2>
              <Link to="/emergency" className="text-xs font-semibold text-[#c8507d] hover:underline">
                Open SOS Console →
              </Link>
            </div>

            {contacts.length === 0 ? (
              <div className="mt-5 rounded-2xl border border-dashed border-[#d4b8c6]/60 bg-[#fffbf9] p-8 text-center text-sm text-[#5d5164]">
                No trusted contacts added yet. Add at least one person so Emergency SOS can notify them quickly.
              </div>
            ) : (
              <div className="mt-5 space-y-3">
                {contacts.map((contact) => (
                  <div
                    key={contact.id}
                    className="flex flex-col justify-between gap-4 rounded-2xl border border-[#d4b8c6]/40 bg-white/85 p-4 sm:flex-row sm:items-center"
                  >
                    <div>
                      <h3 className="font-bold text-[#2a212f]">{contact.name}</h3>
                      <p className="text-xs text-[#7c7083]">
                        {contact.relationship || "Trusted contact"} · {contact.phone}
                      </p>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <a
                        href={`tel:${contact.phone}`}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#e3f1fd] px-3.5 py-2 text-xs font-semibold text-[#2a6ea6] hover:bg-[#d2e8fb]"
                      >
                        <FiPhone className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Call</span>
                      </a>

                      <button
                        type="button"
                        onClick={() => removeContact(contact.id)}
                        aria-label={`Remove ${contact.name}`}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#fdf2f7] px-3.5 py-2 text-xs font-semibold text-[#b42748] hover:bg-[#f9dce8] cursor-pointer"
                      >
                        <FiTrash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </MainLayout>
  );
}

export default Profile;
