"use client"

// Header.tsx


interface HeaderProps {
  onToggleMode: () => void;
  onSubjectSelect: (subject: string) => void;
}

const Header: React.FC<HeaderProps> = ({ onToggleMode, onSubjectSelect }) => {
  const subjects = ["Science", "Art", "Commerce"];

  return (
    <div className="flex justify-between items-center p-4">
      {/* Profile */}
      <div className="flex items-center">
        <img
          src="profile-img.jpg"
          alt="Profile"
          className="w-12 h-12 rounded-full border-2 border-[#007F73] object-cover"
        />
        <span className="ml-3 text-white">User Name</span>
      </div>

      {/* Mode Toggle */}
      <button
        onClick={onToggleMode}
        className="p-2 rounded-full bg-[#007F73] text-white"
      >
        🌙 / 🌞
      </button>

      {/* Subject Dropdown */}
      <select
        onChange={(e) => onSubjectSelect(e.target.value)}
        className="p-2 rounded-lg bg-[#007F73] text-white"
      >
        {subjects.map((subject, index) => (
          <option key={index} value={subject}>
            {subject}
          </option>
        ))}
      </select>
    </div>
  );
};

export default Header;
