import { InboxIcon } from "lucide-react";

const EmptyState = ({ icon: Icon = InboxIcon, title = "Nothing here yet", description, action }) => (
  <div className="flex flex-col items-center justify-center py-16 text-center px-4">
    <div
      className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4"
      style={{ backgroundColor: "#F7F3ED", border: "1px solid #E5D9CA" }}
    >
      <Icon className="w-8 h-8" style={{ color: "#887B6D" }} />
    </div>
    <h3 className="text-base font-semibold mb-1" style={{ color: "#3D3025" }}>
      {title}
    </h3>
    {description && (
      <p className="text-sm max-w-sm" style={{ color: "#887B6D" }}>
        {description}
      </p>
    )}
    {action && <div className="mt-4">{action}</div>}
  </div>
);

export default EmptyState;
