"use client";

import { useSettingsForm } from "@/features/settings/hooks/use-settings-form";
import { updateLocalizationAction } from "@/features/settings/actions/settings-actions";
import { SelectField, SubmitBar } from "@/features/settings/components/settings-fields";
import type { SettingsView } from "@/features/settings/types";

const LANGUAGES = ["en", "de", "fr", "es", "nb", "sv"];
const TIMEZONES = ["UTC", "Europe/London", "Europe/Berlin", "Europe/Oslo", "Europe/Stockholm", "Asia/Dhaka", "America/New_York", "America/Los_Angeles", "Asia/Singapore"];
const DATE_FORMATS = ["MMM d, yyyy", "d MMM yyyy", "yyyy-MM-dd", "dd/MM/yyyy", "MM/dd/yyyy"];
const TIME_FORMATS = ["h:mm a", "HH:mm"];
const CURRENCIES = ["USD", "EUR", "GBP", "NOK", "SEK", "BDT", "SGD"];
const NUMBER_FORMATS = ["en-US", "de-DE", "en-GB", "nb-NO", "sv-SE"];

const opts = (list: string[]) => list.map((v) => ({ value: v, label: v }));

export function LocalizationForm({ settings }: { settings: SettingsView }) {
  const { values, setField, dirty, pending, submit } = useSettingsForm(
    {
      defaultLanguage: settings.defaultLanguage,
      timeZone: settings.timeZone,
      dateFormat: settings.dateFormat,
      timeFormat: settings.timeFormat,
      currency: settings.currency,
      numberFormat: settings.numberFormat,
    },
    updateLocalizationAction
  );

  return (
    <form onSubmit={submit} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField label="Default language" value={values.defaultLanguage} onChange={(v) => setField("defaultLanguage", v)} options={opts(LANGUAGES)} />
        <SelectField label="Time zone" value={values.timeZone} onChange={(v) => setField("timeZone", v)} options={opts(TIMEZONES)} />
        <SelectField label="Date format" value={values.dateFormat} onChange={(v) => setField("dateFormat", v)} options={opts(DATE_FORMATS)} />
        <SelectField label="Time format" value={values.timeFormat} onChange={(v) => setField("timeFormat", v)} options={opts(TIME_FORMATS)} />
        <SelectField label="Currency" value={values.currency} onChange={(v) => setField("currency", v)} options={opts(CURRENCIES)} />
        <SelectField label="Number format" value={values.numberFormat} onChange={(v) => setField("numberFormat", v)} options={opts(NUMBER_FORMATS)} />
      </div>
      <SubmitBar dirty={dirty} pending={pending} />
    </form>
  );
}
