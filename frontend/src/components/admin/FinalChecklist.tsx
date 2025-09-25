import React, { useState } from "react";

const FinalChecklist: React.FC = () => {
  const [checkedItems, setCheckedItems] = useState<{ [key: string]: boolean }>(
    {}
  );

  const checklist = [
    {
      category: "Authentication & Security",
      items: [
        "All user roles can login successfully",
        "Role-based access controls working",
        "JWT tokens properly managed",
        "Protected routes enforce permissions",
        "Password validation enforced",
      ],
    },
    {
      category: "Student Interface",
      items: [
        "Program management functional",
        "Course catalog searchable",
        "Schedule planner with conflict detection",
        "Graduation timeline accurate",
        "All form validations working",
      ],
    },
    {
      category: "Faculty Interface",
      items: [
        "Advisee management complete",
        "Approval queue processing",
        "Schedule review tools working",
        "Communication features operational",
      ],
    },
    {
      category: "Admin Interface",
      items: [
        "User CRUD operations working",
        "Advisor assignment tools functional",
        "System health monitoring active",
        "Integration testing complete",
        "Data consistency validation passing",
      ],
    },
  ];

  const handleCheck = (category: string, itemIndex: number) => {
    const key = `${category}-${itemIndex}`;
    setCheckedItems((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  return (
    <div style={{ padding: "20px", maxWidth: "800px", margin: "0 auto" }}>
      <h3>Final Demo Checklist</h3>
      {checklist.map((section, sectionIndex) => (
        <div key={sectionIndex} style={{ marginBottom: "24px" }}>
          <h4>{section.category}</h4>
          {section.items.map((item, itemIndex) => (
            <div key={itemIndex} style={{ margin: "8px 0" }}>
              <label
                style={{ display: "flex", alignItems: "center", gap: "8px" }}
              >
                <input
                  type="checkbox"
                  checked={
                    checkedItems[`${section.category}-${itemIndex}`] || false
                  }
                  onChange={() => handleCheck(section.category, itemIndex)}
                />
                {item}
              </label>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
};

export default FinalChecklist;
