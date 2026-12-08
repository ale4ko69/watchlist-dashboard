import { Label, ListBox, Select } from '@heroui/react';

export function FilterSelect({ label, value, options, onChange, disabled = false }) {
  return (
    <Select className="filter-select" selectedKey={value || 'all'} onSelectionChange={(key) => onChange(key === 'all' ? '' : String(key))} isDisabled={disabled}>
      <Label>{label}</Label>
      <Select.Trigger><Select.Value /><Select.Indicator /></Select.Trigger>
      <Select.Popover>
        <ListBox>
          {options.map((option) => <ListBox.Item key={option.value || 'all'} id={option.value || 'all'} textValue={option.label}>{option.label}<ListBox.ItemIndicator /></ListBox.Item>)}
        </ListBox>
      </Select.Popover>
    </Select>
  );
}
