import { Link } from "react-router-dom";
import { FiPhone, FiUserPlus, FiUsers } from "react-icons/fi";

function ContactsCard({ contacts = [] }) {
  return (
    <section className="glass-card rounded-3xl p-6">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#fdece2] text-[#b85a34]">
            <FiUsers className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-lg font-bold text-[#2a212f]">Trusted Contacts</h2>
            <p className="text-xs text-[#7c7083]">One-tap call in urgent moments</p>
          </div>
        </div>

        <Link
          to="/profile"
          className="text-xs font-semibold text-[#c8507d] hover:underline"
        >
          Manage
        </Link>
      </div>

      {contacts.length === 0 ? (
        <div className="mt-5 rounded-2xl border border-dashed border-[#d4b8c6]/60 bg-[#fffbf9] p-5 text-center">
          <p className="text-sm text-[#5d5164]">
            No trusted contacts saved yet. Add someone you rely on so SOS alerts can reach them quickly.
          </p>
          <Link
            to="/profile"
            className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-[#f9dce8] px-4 py-2 text-xs font-semibold text-[#c8507d] hover:bg-[#f3cadc] transition-colors"
          >
            <FiUserPlus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add Trusted Contact</span>
          </Link>
        </div>
      ) : (
        <div className="mt-5 space-y-3">
          {contacts.slice(0, 3).map((contact) => (
            <div
              key={contact.id}
              className="flex items-center justify-between gap-3 rounded-2xl border border-[#d4b8c6]/35 bg-white/80 p-3.5 transition-shadow hover:shadow-sm"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-[#2a212f]">
                  {contact.name}
                </p>
                <p className="truncate text-xs text-[#7c7083]">
                  {contact.relationship || "Trusted contact"} · {contact.phone}
                </p>
              </div>

              <a
                href={`tel:${contact.phone}`}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#c8507d] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#b23f6a] transition-colors"
              >
                <FiPhone className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Call</span>
              </a>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default ContactsCard;
