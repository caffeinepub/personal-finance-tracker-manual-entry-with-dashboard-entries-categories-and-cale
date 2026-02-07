import Map "mo:core/Map";
import Nat "mo:core/Nat";
import Order "mo:core/Order";
import Array "mo:core/Array";
import Time "mo:core/Time";
import Int "mo:core/Int";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import Migration "migration";

(with migration = Migration.run)
actor {
  type FinanceEntry = {
    id : Nat;
    entryType : EntryType;
    amount : Int;
    category : Text;
    note : Text;
    timestamp : Time.Time;
    status : Status;
    isRecurring : Bool;
    parentRecurringId : ?Nat;
  };

  type EntryType = { #income; #expense; };

  type Status = { #upcoming; #paidReceived };

  module FinanceEntry {
    public func compareByAmount(financeEntry1 : FinanceEntry, financeEntry2 : FinanceEntry) : Order.Order {
      Int.compare(financeEntry1.amount, financeEntry2.amount);
    };
  };

  type CurrencyPreference = {
    country : Text;
    currencyCode : Text;
    locale : Text;
  };

  let financeEntries = Map.empty<Nat, FinanceEntry>();
  let recurringTemplates = Map.empty<Nat, FinanceEntry>();
  let currencyPreferences = Map.empty<Principal, CurrencyPreference>();

  var nextEntryId = 0;
  var currentMoney : Int = 0;
  var savings : Int = 0;

  public shared ({ caller }) func addEntry(
    entryType : EntryType,
    amount : Int,
    category : Text,
    note : Text,
    timestamp : Time.Time,
    status : Status,
    isRecurring : Bool
  ) : async Nat {
    let id = nextEntryId;
    let entry : FinanceEntry = {
      id;
      entryType;
      amount;
      category;
      note;
      timestamp;
      status;
      isRecurring;
      parentRecurringId = null;
    };

    financeEntries.add(id, entry);

    if (isRecurring) {
      let recurringTemplate = {
        id;
        entryType;
        amount;
        category;
        note;
        timestamp;
        status;
        isRecurring;
        parentRecurringId = null;
      };
      recurringTemplates.add(id, recurringTemplate);
    };

    if (not isRecurring and (timestamp % (365 * 24 * 60 * 60 * 1000000000)) == 0) {
      let entriesToUpdate = financeEntries.filter(
        func(_, e) {
          (e.parentRecurringId == ?id) and e.isRecurring
        }
      );

      for ((_, recurringEntry) in entriesToUpdate.entries()) {
        let updatedEntry : FinanceEntry = {
          recurringEntry with
          status
        };
        financeEntries.add(recurringEntry.id, updatedEntry);
      };
    };

    nextEntryId += 1;
    id;
  };

  public query ({ caller }) func getAllEntries() : async [FinanceEntry] {
    financeEntries.values().toArray();
  };

  public query ({ caller }) func getAllEntriesByAmount() : async [FinanceEntry] {
    financeEntries.values().toArray().sort(FinanceEntry.compareByAmount);
  };

  public shared ({ caller }) func updateEntry(
    id : Nat,
    entryType : EntryType,
    amount : Int,
    category : Text,
    note : Text,
    timestamp : Time.Time,
    status : Status
  ) : async () {
    switch (financeEntries.get(id)) {
      case (null) { Runtime.trap("Entry does not exist.") };
      case (?existingEntry) {
        let updatedEntry : FinanceEntry = {
          id;
          entryType;
          amount;
          category;
          note;
          timestamp;
          status;
          isRecurring = existingEntry.isRecurring;
          parentRecurringId = existingEntry.parentRecurringId;
        };
        financeEntries.add(id, updatedEntry);
      };
    };
  };

  public shared ({ caller }) func deleteEntry(id : Nat) : async () {
    switch (financeEntries.get(id)) {
      case (null) { Runtime.trap("Entry does not exist.") };
      case (?_) { financeEntries.remove(id) };
    };
  };

  public shared ({ caller }) func updateCurrentMoney(amount : Int) : async () {
    currentMoney := amount;
  };

  public shared ({ caller }) func updateSavings(amount : Int) : async () {
    savings := amount;
  };

  public query ({ caller }) func getCurrentMoney() : async Int {
    currentMoney;
  };

  public query ({ caller }) func getSavings() : async Int {
    savings;
  };

  public query ({ caller }) func getAllRecurringTemplates() : async [FinanceEntry] {
    recurringTemplates.values().toArray();
  };

  public query ({ caller }) func getAllUpcomingEntries() : async [FinanceEntry] {
    let upcoming = financeEntries.values().toArray().filter(
      func(e) { e.status == #upcoming }
    );
    upcoming;
  };

  public shared ({ caller }) func setCurrencyPreference(
    country : Text,
    currencyCode : Text,
    locale : Text
  ) : async () {
    let newPreference : CurrencyPreference = {
      country;
      currencyCode;
      locale;
    };
    currencyPreferences.add(caller, newPreference);
  };

  public query ({ caller }) func getCurrencyPreference() : async ?CurrencyPreference {
    currencyPreferences.get(caller);
  };

  public shared ({ caller }) func switchCurrency(
    currencyCode : Text,
    locale : Text
  ) : async () {
    switch (currencyPreferences.get(caller)) {
      case (null) { Runtime.trap("No existing preference found.") };
      case (?existingPreference) {
        let updatedPreference : CurrencyPreference = {
          country = existingPreference.country;
          currencyCode;
          locale;
        };
        currencyPreferences.add(caller, updatedPreference);
      };
    };
  };
};
