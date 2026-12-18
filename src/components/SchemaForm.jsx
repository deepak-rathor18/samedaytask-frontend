import Input from "./Input";

export default function SchemaForm({
  fields,
  values,
  onChange,
  errors,
  columns = 2,
  showHints = true,
}) {
  const gridColumns = columns === 1 ? "grid-cols-1" : "grid-cols-1 sm:grid-cols-2";
  return (
    <div className={`grid gap-4 ${gridColumns}`}>
      {fields.map((field) => (
        <Input
          key={field.name}
          id={`field-${field.name}`}
          name={field.name}
          label={field.label}
          type={field.type || "text"}
          value={values[field.name] || ""}
          maxLength={field.maxLength}
          placeholder={field.placeholder}
          hint={showHints ? field.helpText : undefined}
          error={errors[field.name]}
          inputMode={field.type === "tel" || field.name === "number" ? "numeric" : "text"}
          onChange={(event) => {
            let next = event.target.value;
            if (field.name === "number" || field.name === "customerNumber" || field.name === "pincode") {
              next = next.replace(/\D/g, "");
            }
            onChange(field.name, next);
          }}
          className={field.name === "pincode" ? "sm:col-span-1" : ""}
          required={field.required}
        />
      ))}
    </div>
  );
}
