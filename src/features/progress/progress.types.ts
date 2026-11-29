export type LastVisit = {
  href: string;
  title: string;
  /** Title of the module the page belongs to, when it has one. */
  module?: string;
  /** Epoch milliseconds of the visit. */
  at: number;
};

export type StudyProgress = {
  /** Hrefs of the pages the student marked as studied. */
  completed: string[];
  /** Last content page opened, for "continue where you left off". */
  last: LastVisit | null;
};

/** A module as the progress widgets need it: its title, link and every topic href. */
export type ProgressModule = {
  title: string;
  href: string;
  pageHrefs: string[];
};
