import type { GIFICode } from "./types";
import { CRA_SOURCES } from "./sources";

const GIFI_CATALOGUE: readonly GIFICode[] = [
  {
    code: "8521",
    description: "Advertising",
    category: "Operating Expenses",
    parentCategory: "Business Expenses",
    applicableExpenseTypes: [
      "advertising",
      "advertisement",
      "ads",
      "advertising expenses",
    ],
    source: CRA_SOURCES.gifi,
  },
  {
    code: "8810",
    description: "Office expenses",
    category: "Operating Expenses",
    parentCategory: "Business Expenses",
    applicableExpenseTypes: [
      "office expenses",
      "office",
    ],
    source: CRA_SOURCES.gifi,
  },
  {
    code: "8811",
    description: "Office stationery and supplies",
    category: "Operating Expenses",
    parentCategory: "Office Expenses",
    applicableExpenseTypes: [
      "office supplies",
      "stationery",
      "office stationery",
    ],
    source: CRA_SOURCES.gifi,
  },
  {
    code: "9225",
    description: "Telephone and telecommunications",
    category: "Operating Expenses",
    parentCategory: "Business Expenses",
    applicableExpenseTypes: [
      "telephone",
      "phone",
      "telecommunications",
      "mobile phone",
      "cell phone",
    ],
    source: CRA_SOURCES.gifi,
  },
  {
    code: "8523",
    description: "Meals and entertainment",
    category: "Operating Expenses",
    parentCategory: "Business Expenses",
    applicableExpenseTypes: [
      "meals",
      "entertainment",
      "meals and entertainment",
    ],
    source: CRA_SOURCES.gifi,
  },
  {
    code: "9200",
    description: "Travel expenses",
    category: "Operating Expenses",
    parentCategory: "Business Expenses",
    applicableExpenseTypes: [
      "travel",
      "business travel",
      "travel expenses",
      "lodging",
      "accommodation",
    ],
    source: CRA_SOURCES.gifi,
  },
];

export function getGIFICatalogue(): readonly GIFICode[] {
  return GIFI_CATALOGUE;
}

export function findGIFIByCode(code: string): GIFICode | null {
  const normalizedCode = code.trim();

  return (
    GIFI_CATALOGUE.find((entry) => entry.code === normalizedCode) ?? null
  );
}

export function findGIFIByExpenseType(
  expenseType: string,
): GIFICode[] {
  const normalizedExpenseType = expenseType.trim().toLowerCase();

  if (!normalizedExpenseType) {
    return [];
  }

  return GIFI_CATALOGUE.filter((entry) =>
    entry.applicableExpenseTypes.some(
      (type) => type.toLowerCase() === normalizedExpenseType,
    ),
  );
}

export function isValidGIFICode(code: string): boolean {
  return findGIFIByCode(code) !== null;
}