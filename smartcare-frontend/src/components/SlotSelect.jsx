import FormField from "@/components/FormField";
import { fmtTime } from "@/utils/format";

// Dropdown of FREE slots. slots = [{ start_time, end_time }] from doctorService.getSlots
export default function SlotSelect({
  label = "Time Slot",
  slots,
  loading,
  ready,
  value,
  onChange,
  error,
}) {
  let placeholder = "Select a slot";
  let hint = "Only free slots are shown for the selected date.";
  if (!ready) placeholder = "Select doctor and date first";
  else if (loading) placeholder = "Loading slots...";
  else if (slots.length === 0) {
    placeholder = "No free slots";
    hint = "The doctor is not available on this date or all slots are booked. Try another date.";
  }
  return (
    <FormField
      as="select"
      label={label}
      name="start_time"
      value={value}
      onChange={onChange}
      disabled={!ready || loading || slots.length === 0}
      placeholder={placeholder}
      options={slots.map((s) => ({
        value: s.start_time,
        label: `${fmtTime(s.start_time)} - ${fmtTime(s.end_time)}`,
      }))}
      hint={hint}
      error={error}
    />
  );
}
