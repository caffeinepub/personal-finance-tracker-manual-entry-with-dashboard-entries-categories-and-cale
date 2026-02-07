import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface FinanceEntry {
    id: bigint;
    status: Status;
    entryType: EntryType;
    isRecurring: boolean;
    note: string;
    parentRecurringId?: bigint;
    timestamp: Time;
    category: string;
    amount: bigint;
}
export type Time = bigint;
export interface CurrencyPreference {
    country: string;
    locale: string;
    currencyCode: string;
}
export enum EntryType {
    expense = "expense",
    income = "income"
}
export enum Status {
    upcoming = "upcoming",
    paidReceived = "paidReceived"
}
export interface backendInterface {
    addEntry(entryType: EntryType, amount: bigint, category: string, note: string, timestamp: Time, status: Status, isRecurring: boolean): Promise<bigint>;
    deleteEntry(id: bigint): Promise<void>;
    getAllEntries(): Promise<Array<FinanceEntry>>;
    getAllEntriesByAmount(): Promise<Array<FinanceEntry>>;
    getAllRecurringTemplates(): Promise<Array<FinanceEntry>>;
    getAllUpcomingEntries(): Promise<Array<FinanceEntry>>;
    getCurrencyPreference(): Promise<CurrencyPreference | null>;
    getCurrentMoney(): Promise<bigint>;
    getSavings(): Promise<bigint>;
    setCurrencyPreference(country: string, currencyCode: string, locale: string): Promise<void>;
    switchCurrency(currencyCode: string, locale: string): Promise<void>;
    updateCurrentMoney(amount: bigint): Promise<void>;
    updateEntry(id: bigint, entryType: EntryType, amount: bigint, category: string, note: string, timestamp: Time, status: Status): Promise<void>;
    updateSavings(amount: bigint): Promise<void>;
}
