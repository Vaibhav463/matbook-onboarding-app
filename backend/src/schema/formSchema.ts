export const formSchema = {
  title: "Employee Onboarding Form",
  description: "Fill in the employee details for onboarding.",
  fields: [
    {
      id: "fullName",
      label: "Full Name",
      type: "text",
      placeholder: "Enter full name",
      required: true,
      validations: {
        minLength: 3,
        maxLength: 50
      }
    },
    {
      id: "age",
      label: "Age",
      type: "number",
      placeholder: "Enter age",
      required: true,
      validations: {
        min: 18,
        max: 60
      }
    },
    {
      id: "department",
      label: "Department",
      type: "select",
      placeholder: "Select department",
      required: true,
      options: ["HR", "Engineering", "Sales", "Marketing"]
    },
    {
      id: "skills",
      label: "Skills",
      type: "multi-select",
      placeholder: "Select skills",
      required: true,
      options: ["JavaScript", "React", "Node.js", "Python", "UI/UX"],
      validations: {
        minSelected: 1,
        maxSelected: 5
      }
    },
    {
      id: "joiningDate",
      label: "Joining Date",
      type: "date",
      placeholder: "Select joining date",
      required: true,
      validations: {
        minDate: "2020-01-01"
      }
    },
    {
      id: "bio",
      label: "Short Bio",
      type: "textarea",
      placeholder: "Write a short bio",
      required: false,
      validations: {
        maxLength: 200
      }
    },
    {
      id: "isRemote",
      label: "Remote Employee",
      type: "switch",
      required: false
    }
  ]
};
