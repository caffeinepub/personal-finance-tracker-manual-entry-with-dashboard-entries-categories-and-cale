import Map "mo:core/Map";
import Nat "mo:core/Nat";
import Time "mo:core/Time";
import Int "mo:core/Int";
import Principal "mo:core/Principal";

module {
  type OldEntryType = { #income; #expense };
  type OldFinanceEntry = {
    id : Nat;
    entryType : OldEntryType;
    amount : Int;
    category : Text;
    note : Text;
    timestamp : Time.Time;
  };
  type OldCurrencyPreference = {
    country : Text;
    currencyCode : Text;
    locale : Text;
  };
  type OldActor = {
    financeEntries : Map.Map<Nat, OldFinanceEntry>;
    currencyPreferences : Map.Map<Principal, OldCurrencyPreference>;
    nextEntryId : Nat;
    currentMoney : Int;
    savings : Int;
  };

  type EntryType = { #income; #expense };
  type Status = { #upcoming; #paidReceived };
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
  type CurrencyPreference = {
    country : Text;
    currencyCode : Text;
    locale : Text;
  };
  type NewActor = {
    financeEntries : Map.Map<Nat, FinanceEntry>;
    recurringTemplates : Map.Map<Nat, FinanceEntry>;
    currencyPreferences : Map.Map<Principal, CurrencyPreference>;
    nextEntryId : Nat;
    currentMoney : Int;
    savings : Int;
  };

  public func run(old : OldActor) : NewActor {
    // Migrate old finance entries to new structure
    let migratedFinanceEntries = old.financeEntries.map<Nat, OldFinanceEntry, FinanceEntry>(
      func(_id, oldEntry) {
        {
          oldEntry with
          status = #paidReceived;
          isRecurring = false;
          parentRecurringId = null;
        };
      }
    );

    // Populate recurringTemplates as empty for the initial migration
    let emptyRecurringTemplates = Map.empty<Nat, FinanceEntry>();

    {
      financeEntries = migratedFinanceEntries;
      recurringTemplates = emptyRecurringTemplates;
      currencyPreferences = old.currencyPreferences;
      nextEntryId = old.nextEntryId;
      currentMoney = old.currentMoney;
      savings = old.savings;
    };
  };
};
