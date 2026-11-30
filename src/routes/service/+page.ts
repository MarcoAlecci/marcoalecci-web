import { groupByYear } from "$lib/utils";
import { service } from "../../content/service";
import type { PageLoad } from "./$types";

const preferredJournals = ["TOSEM", "EMSE", "TSE", "TDSC", "SCICO"];

const getJournalPriority = (name: string) => {
  const index = preferredJournals.findIndex((acronym) => name.startsWith(`[${acronym}]`));
  return index === -1 ? preferredJournals.length : index;
};

export const load = (async () => {
  const services = service.map((item) => ({
    ...item,
    instances:
      item.groupByYear === false
        ? item.instances
            .map((instance) => ({
              ...instance,
              years: instance.years?.slice().sort((a, b) => b - a)
            }))
            .sort((a, b) => {
              if (item.id === "journalReviews") {
                const priority = getJournalPriority(a.conference.name) - getJournalPriority(b.conference.name);
                if (priority !== 0) return priority;
              }
              return (b.years?.[0] ?? 0) - (a.years?.[0] ?? 0);
            })
        : item.instances,
    groups: item.groupByYear === false ? [] : groupByYear(item.instances, (instance) => instance.conference.date)
  }));

  return {
    services
  };
}) satisfies PageLoad;
