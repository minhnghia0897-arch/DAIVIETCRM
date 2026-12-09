export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  graphql_public: {
    Tables: {
      [_ in never]: never;
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      graphql: {
        Args: { extensions?: Json; operationName?: string; query?: string; variables?: Json };
        Returns: Json;
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
  public: {
    Tables: {
      absences: {
        Row: {
          approved_by: string | null;
          created_at: string;
          created_by: string | null;
          deleted_at: string | null;
          ends_on: string;
          id: string;
          kind: string;
          note: string | null;
          showroom_id: string;
          starts_on: string;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          approved_by?: string | null;
          created_at?: string;
          created_by?: string | null;
          deleted_at?: string | null;
          ends_on: string;
          id?: string;
          kind: string;
          note?: string | null;
          showroom_id: string;
          starts_on: string;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          approved_by?: string | null;
          created_at?: string;
          created_by?: string | null;
          deleted_at?: string | null;
          ends_on?: string;
          id?: string;
          kind?: string;
          note?: string | null;
          showroom_id?: string;
          starts_on?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "absences_approved_by_fkey";
            columns: ["approved_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "absences_showroom_id_fkey";
            columns: ["showroom_id"];
            isOneToOne: false;
            referencedRelation: "showrooms";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "absences_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      ai_knowledge: {
        Row: {
          body: string;
          created_at: string;
          created_by: string | null;
          id: string;
          is_active: boolean;
          showroom_id: string;
          sort: number;
          title: string;
          updated_at: string;
        };
        Insert: {
          body: string;
          created_at?: string;
          created_by?: string | null;
          id?: string;
          is_active?: boolean;
          showroom_id: string;
          sort?: number;
          title: string;
          updated_at?: string;
        };
        Update: {
          body?: string;
          created_at?: string;
          created_by?: string | null;
          id?: string;
          is_active?: boolean;
          showroom_id?: string;
          sort?: number;
          title?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "ai_knowledge_showroom_id_fkey";
            columns: ["showroom_id"];
            isOneToOne: false;
            referencedRelation: "showrooms";
            referencedColumns: ["id"];
          },
        ];
      };
      ai_runs: {
        Row: {
          action: string | null;
          cache_read_tokens: number;
          cache_write_tokens: number;
          conversation_id: string;
          cost_usd_micros: number;
          cost_vnd: number;
          created_at: string;
          error: string | null;
          finished_at: string | null;
          handoff_reason: string | null;
          id: string;
          input_tokens: number;
          lead_id: string | null;
          model: string | null;
          output_tokens: number;
          reply_message_id: string | null;
          showroom_id: string;
          started_at: string;
          status: string;
          summary: string | null;
          trigger_message_id: string;
          updated_at: string;
        };
        Insert: {
          action?: string | null;
          cache_read_tokens?: number;
          cache_write_tokens?: number;
          conversation_id: string;
          cost_usd_micros?: number;
          cost_vnd?: number;
          created_at?: string;
          error?: string | null;
          finished_at?: string | null;
          handoff_reason?: string | null;
          id?: string;
          input_tokens?: number;
          lead_id?: string | null;
          model?: string | null;
          output_tokens?: number;
          reply_message_id?: string | null;
          showroom_id: string;
          started_at?: string;
          status?: string;
          summary?: string | null;
          trigger_message_id: string;
          updated_at?: string;
        };
        Update: {
          action?: string | null;
          cache_read_tokens?: number;
          cache_write_tokens?: number;
          conversation_id?: string;
          cost_usd_micros?: number;
          cost_vnd?: number;
          created_at?: string;
          error?: string | null;
          finished_at?: string | null;
          handoff_reason?: string | null;
          id?: string;
          input_tokens?: number;
          lead_id?: string | null;
          model?: string | null;
          output_tokens?: number;
          reply_message_id?: string | null;
          showroom_id?: string;
          started_at?: string;
          status?: string;
          summary?: string | null;
          trigger_message_id?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "ai_runs_conversation_id_fkey";
            columns: ["conversation_id"];
            isOneToOne: false;
            referencedRelation: "conversations";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "ai_runs_lead_id_fkey";
            columns: ["lead_id"];
            isOneToOne: false;
            referencedRelation: "leads";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "ai_runs_reply_message_id_fkey";
            columns: ["reply_message_id"];
            isOneToOne: false;
            referencedRelation: "messages";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "ai_runs_showroom_id_fkey";
            columns: ["showroom_id"];
            isOneToOne: false;
            referencedRelation: "showrooms";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "ai_runs_trigger_message_id_fkey";
            columns: ["trigger_message_id"];
            isOneToOne: true;
            referencedRelation: "messages";
            referencedColumns: ["id"];
          },
        ];
      };
      approvals: {
        Row: {
          created_at: string;
          decided_at: string | null;
          decided_by: string | null;
          decision_note: string | null;
          entity: string;
          entity_id: string;
          id: string;
          payload: NonNullable<Json>;
          reason: string;
          requested_by: string | null;
          requested_by_type: string;
          showroom_id: string;
          status: string;
          type: string;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          decided_at?: string | null;
          decided_by?: string | null;
          decision_note?: string | null;
          entity: string;
          entity_id: string;
          id?: string;
          payload?: NonNullable<Json>;
          reason: string;
          requested_by?: string | null;
          requested_by_type?: string;
          showroom_id: string;
          status?: string;
          type: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          decided_at?: string | null;
          decided_by?: string | null;
          decision_note?: string | null;
          entity?: string;
          entity_id?: string;
          id?: string;
          payload?: NonNullable<Json>;
          reason?: string;
          requested_by?: string | null;
          requested_by_type?: string;
          showroom_id?: string;
          status?: string;
          type?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "approvals_decided_by_fkey";
            columns: ["decided_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "approvals_showroom_id_fkey";
            columns: ["showroom_id"];
            isOneToOne: false;
            referencedRelation: "showrooms";
            referencedColumns: ["id"];
          },
        ];
      };
      assignment_rules: {
        Row: {
          created_at: string;
          created_by: string | null;
          id: string;
          max_uncontacted_per_person: number;
          mode: string;
          showroom_id: string;
          sla_minutes: number;
          updated_at: string;
          working_hours: NonNullable<Json>;
        };
        Insert: {
          created_at?: string;
          created_by?: string | null;
          id?: string;
          max_uncontacted_per_person?: number;
          mode?: string;
          showroom_id: string;
          sla_minutes?: number;
          updated_at?: string;
          working_hours?: NonNullable<Json>;
        };
        Update: {
          created_at?: string;
          created_by?: string | null;
          id?: string;
          max_uncontacted_per_person?: number;
          mode?: string;
          showroom_id?: string;
          sla_minutes?: number;
          updated_at?: string;
          working_hours?: NonNullable<Json>;
        };
        Relationships: [
          {
            foreignKeyName: "assignment_rules_showroom_id_fkey";
            columns: ["showroom_id"];
            isOneToOne: true;
            referencedRelation: "showrooms";
            referencedColumns: ["id"];
          },
        ];
      };
      audit_logs: {
        Row: {
          action: string;
          actor_id: string | null;
          actor_type: string;
          at: string;
          entity: string;
          entity_id: string | null;
          id: number;
          ip: unknown;
          metadata: NonNullable<Json>;
          showroom_id: string | null;
        };
        Insert: {
          action: string;
          actor_id?: string | null;
          actor_type?: string;
          at?: string;
          entity: string;
          entity_id?: string | null;
          id?: never;
          ip?: unknown;
          metadata?: NonNullable<Json>;
          showroom_id?: string | null;
        };
        Update: {
          action?: string;
          actor_id?: string | null;
          actor_type?: string;
          at?: string;
          entity?: string;
          entity_id?: string | null;
          id?: never;
          ip?: unknown;
          metadata?: NonNullable<Json>;
          showroom_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "audit_logs_showroom_id_fkey";
            columns: ["showroom_id"];
            isOneToOne: false;
            referencedRelation: "showrooms";
            referencedColumns: ["id"];
          },
        ];
      };
      budget_ranges: {
        Row: {
          created_at: string;
          created_by: string | null;
          id: string;
          is_active: boolean;
          key: string;
          label: string;
          showroom_id: string;
          sort: number;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          created_by?: string | null;
          id?: string;
          is_active?: boolean;
          key: string;
          label: string;
          showroom_id: string;
          sort?: number;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          created_by?: string | null;
          id?: string;
          is_active?: boolean;
          key?: string;
          label?: string;
          showroom_id?: string;
          sort?: number;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "budget_ranges_showroom_id_fkey";
            columns: ["showroom_id"];
            isOneToOne: false;
            referencedRelation: "showrooms";
            referencedColumns: ["id"];
          },
        ];
      };
      call_outcomes: {
        Row: {
          created_at: string;
          created_by: string | null;
          id: string;
          is_active: boolean;
          key: string;
          label: string;
          showroom_id: string;
          sort: number;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          created_by?: string | null;
          id?: string;
          is_active?: boolean;
          key: string;
          label: string;
          showroom_id: string;
          sort?: number;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          created_by?: string | null;
          id?: string;
          is_active?: boolean;
          key?: string;
          label?: string;
          showroom_id?: string;
          sort?: number;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "call_outcomes_showroom_id_fkey";
            columns: ["showroom_id"];
            isOneToOne: false;
            referencedRelation: "showrooms";
            referencedColumns: ["id"];
          },
        ];
      };
      calls: {
        Row: {
          agent_id: string | null;
          channel: string;
          contact_id: string | null;
          created_at: string;
          created_by: string | null;
          direction: string;
          duration_sec: number | null;
          from_e164: string | null;
          id: string;
          lead_id: string | null;
          outcome_id: string | null;
          provider: string;
          provider_call_id: string | null;
          recording_path: string | null;
          showroom_id: string;
          started_at: string;
          status: string;
          to_e164: string | null;
          updated_at: string;
        };
        Insert: {
          agent_id?: string | null;
          channel?: string;
          contact_id?: string | null;
          created_at?: string;
          created_by?: string | null;
          direction?: string;
          duration_sec?: number | null;
          from_e164?: string | null;
          id?: string;
          lead_id?: string | null;
          outcome_id?: string | null;
          provider?: string;
          provider_call_id?: string | null;
          recording_path?: string | null;
          showroom_id: string;
          started_at?: string;
          status: string;
          to_e164?: string | null;
          updated_at?: string;
        };
        Update: {
          agent_id?: string | null;
          channel?: string;
          contact_id?: string | null;
          created_at?: string;
          created_by?: string | null;
          direction?: string;
          duration_sec?: number | null;
          from_e164?: string | null;
          id?: string;
          lead_id?: string | null;
          outcome_id?: string | null;
          provider?: string;
          provider_call_id?: string | null;
          recording_path?: string | null;
          showroom_id?: string;
          started_at?: string;
          status?: string;
          to_e164?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "calls_agent_id_fkey";
            columns: ["agent_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "calls_contact_id_fkey";
            columns: ["contact_id"];
            isOneToOne: false;
            referencedRelation: "contacts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "calls_contact_id_fkey";
            columns: ["contact_id"];
            isOneToOne: false;
            referencedRelation: "customer_list";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "calls_lead_id_fkey";
            columns: ["lead_id"];
            isOneToOne: false;
            referencedRelation: "leads";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "calls_outcome_id_fkey";
            columns: ["outcome_id"];
            isOneToOne: false;
            referencedRelation: "call_outcomes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "calls_showroom_id_fkey";
            columns: ["showroom_id"];
            isOneToOne: false;
            referencedRelation: "showrooms";
            referencedColumns: ["id"];
          },
        ];
      };
      campaign_spend: {
        Row: {
          amount: number;
          campaign_id: string;
          created_at: string;
          created_by: string | null;
          id: string;
          showroom_id: string;
          source: string;
          spend_date: string;
          updated_at: string;
        };
        Insert: {
          amount: number;
          campaign_id: string;
          created_at?: string;
          created_by?: string | null;
          id?: string;
          showroom_id: string;
          source?: string;
          spend_date: string;
          updated_at?: string;
        };
        Update: {
          amount?: number;
          campaign_id?: string;
          created_at?: string;
          created_by?: string | null;
          id?: string;
          showroom_id?: string;
          source?: string;
          spend_date?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "campaign_spend_campaign_id_fkey";
            columns: ["campaign_id"];
            isOneToOne: false;
            referencedRelation: "campaigns";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "campaign_spend_showroom_id_fkey";
            columns: ["showroom_id"];
            isOneToOne: false;
            referencedRelation: "showrooms";
            referencedColumns: ["id"];
          },
        ];
      };
      campaigns: {
        Row: {
          budget: number;
          created_at: string;
          created_by: string | null;
          deleted_at: string | null;
          ends_on: string | null;
          external_id: string | null;
          id: string;
          market: string | null;
          name: string;
          note: string | null;
          owner_id: string | null;
          platform: string;
          requested_budget: number | null;
          showroom_id: string;
          starts_on: string | null;
          status: string;
          updated_at: string;
        };
        Insert: {
          budget?: number;
          created_at?: string;
          created_by?: string | null;
          deleted_at?: string | null;
          ends_on?: string | null;
          external_id?: string | null;
          id?: string;
          market?: string | null;
          name: string;
          note?: string | null;
          owner_id?: string | null;
          platform: string;
          requested_budget?: number | null;
          showroom_id: string;
          starts_on?: string | null;
          status?: string;
          updated_at?: string;
        };
        Update: {
          budget?: number;
          created_at?: string;
          created_by?: string | null;
          deleted_at?: string | null;
          ends_on?: string | null;
          external_id?: string | null;
          id?: string;
          market?: string | null;
          name?: string;
          note?: string | null;
          owner_id?: string | null;
          platform?: string;
          requested_budget?: number | null;
          showroom_id?: string;
          starts_on?: string | null;
          status?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "campaigns_owner_id_fkey";
            columns: ["owner_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "campaigns_showroom_id_fkey";
            columns: ["showroom_id"];
            isOneToOne: false;
            referencedRelation: "showrooms";
            referencedColumns: ["id"];
          },
        ];
      };
      combo_items: {
        Row: {
          combo_id: string;
          id: string;
          is_gift: boolean;
          qty: number;
          showroom_id: string;
          variant_id: string;
        };
        Insert: {
          combo_id: string;
          id?: string;
          is_gift?: boolean;
          qty: number;
          showroom_id: string;
          variant_id: string;
        };
        Update: {
          combo_id?: string;
          id?: string;
          is_gift?: boolean;
          qty?: number;
          showroom_id?: string;
          variant_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "combo_items_combo_id_fkey";
            columns: ["combo_id"];
            isOneToOne: false;
            referencedRelation: "combos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "combo_items_showroom_id_fkey";
            columns: ["showroom_id"];
            isOneToOne: false;
            referencedRelation: "showrooms";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "combo_items_variant_id_fkey";
            columns: ["variant_id"];
            isOneToOne: false;
            referencedRelation: "product_variants";
            referencedColumns: ["id"];
          },
        ];
      };
      combos: {
        Row: {
          channels: string[] | null;
          code: string;
          created_at: string;
          created_by: string | null;
          description: string | null;
          discount: number | null;
          id: string;
          name: string;
          price: number | null;
          pricing_mode: string;
          showroom_id: string;
          status: string;
          updated_at: string;
          valid_from: string | null;
          valid_to: string | null;
        };
        Insert: {
          channels?: string[] | null;
          code: string;
          created_at?: string;
          created_by?: string | null;
          description?: string | null;
          discount?: number | null;
          id?: string;
          name: string;
          price?: number | null;
          pricing_mode: string;
          showroom_id: string;
          status?: string;
          updated_at?: string;
          valid_from?: string | null;
          valid_to?: string | null;
        };
        Update: {
          channels?: string[] | null;
          code?: string;
          created_at?: string;
          created_by?: string | null;
          description?: string | null;
          discount?: number | null;
          id?: string;
          name?: string;
          price?: number | null;
          pricing_mode?: string;
          showroom_id?: string;
          status?: string;
          updated_at?: string;
          valid_from?: string | null;
          valid_to?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "combos_showroom_id_fkey";
            columns: ["showroom_id"];
            isOneToOne: false;
            referencedRelation: "showrooms";
            referencedColumns: ["id"];
          },
        ];
      };
      consents: {
        Row: {
          channel: string;
          contact_id: string;
          created_at: string;
          created_by: string | null;
          granted: boolean;
          granted_at: string;
          id: string;
          provided_by_contact_id: string | null;
          purpose: string;
          showroom_id: string;
          source: string;
          updated_at: string;
          withdrawn_at: string | null;
        };
        Insert: {
          channel: string;
          contact_id: string;
          created_at?: string;
          created_by?: string | null;
          granted: boolean;
          granted_at?: string;
          id?: string;
          provided_by_contact_id?: string | null;
          purpose: string;
          showroom_id: string;
          source: string;
          updated_at?: string;
          withdrawn_at?: string | null;
        };
        Update: {
          channel?: string;
          contact_id?: string;
          created_at?: string;
          created_by?: string | null;
          granted?: boolean;
          granted_at?: string;
          id?: string;
          provided_by_contact_id?: string | null;
          purpose?: string;
          showroom_id?: string;
          source?: string;
          updated_at?: string;
          withdrawn_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "consents_contact_id_fkey";
            columns: ["contact_id"];
            isOneToOne: false;
            referencedRelation: "contacts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "consents_contact_id_fkey";
            columns: ["contact_id"];
            isOneToOne: false;
            referencedRelation: "customer_list";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "consents_provided_by_contact_id_fkey";
            columns: ["provided_by_contact_id"];
            isOneToOne: false;
            referencedRelation: "contacts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "consents_provided_by_contact_id_fkey";
            columns: ["provided_by_contact_id"];
            isOneToOne: false;
            referencedRelation: "customer_list";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "consents_showroom_id_fkey";
            columns: ["showroom_id"];
            isOneToOne: false;
            referencedRelation: "showrooms";
            referencedColumns: ["id"];
          },
        ];
      };
      consumable_links: {
        Row: {
          consumable_variant_id: string;
          created_at: string;
          id: string;
          product_id: string;
          replacement_cycle_months: number;
          showroom_id: string;
        };
        Insert: {
          consumable_variant_id: string;
          created_at?: string;
          id?: string;
          product_id: string;
          replacement_cycle_months: number;
          showroom_id: string;
        };
        Update: {
          consumable_variant_id?: string;
          created_at?: string;
          id?: string;
          product_id?: string;
          replacement_cycle_months?: number;
          showroom_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "consumable_links_consumable_variant_id_fkey";
            columns: ["consumable_variant_id"];
            isOneToOne: false;
            referencedRelation: "product_variants";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "consumable_links_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "consumable_links_showroom_id_fkey";
            columns: ["showroom_id"];
            isOneToOne: false;
            referencedRelation: "showrooms";
            referencedColumns: ["id"];
          },
        ];
      };
      contact_addresses: {
        Row: {
          contact_id: string;
          created_at: string;
          created_by: string | null;
          deleted_at: string | null;
          district: string | null;
          id: string;
          is_default: boolean;
          note: string | null;
          province: string;
          receiver: string | null;
          showroom_id: string;
          street: string | null;
          updated_at: string;
          ward: string | null;
        };
        Insert: {
          contact_id: string;
          created_at?: string;
          created_by?: string | null;
          deleted_at?: string | null;
          district?: string | null;
          id?: string;
          is_default?: boolean;
          note?: string | null;
          province: string;
          receiver?: string | null;
          showroom_id: string;
          street?: string | null;
          updated_at?: string;
          ward?: string | null;
        };
        Update: {
          contact_id?: string;
          created_at?: string;
          created_by?: string | null;
          deleted_at?: string | null;
          district?: string | null;
          id?: string;
          is_default?: boolean;
          note?: string | null;
          province?: string;
          receiver?: string | null;
          showroom_id?: string;
          street?: string | null;
          updated_at?: string;
          ward?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "contact_addresses_contact_id_fkey";
            columns: ["contact_id"];
            isOneToOne: false;
            referencedRelation: "contacts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "contact_addresses_contact_id_fkey";
            columns: ["contact_id"];
            isOneToOne: false;
            referencedRelation: "customer_list";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "contact_addresses_showroom_id_fkey";
            columns: ["showroom_id"];
            isOneToOne: false;
            referencedRelation: "showrooms";
            referencedColumns: ["id"];
          },
        ];
      };
      contact_identities: {
        Row: {
          contact_id: string;
          created_at: string;
          created_by: string | null;
          display_masked: string;
          id: string;
          is_primary: boolean;
          is_valid: boolean;
          showroom_id: string;
          source: string | null;
          type: string;
          updated_at: string;
          value: string;
          value_raw: string | null;
          verified_at: string | null;
        };
        Insert: {
          contact_id: string;
          created_at?: string;
          created_by?: string | null;
          display_masked: string;
          id?: string;
          is_primary?: boolean;
          is_valid?: boolean;
          showroom_id: string;
          source?: string | null;
          type: string;
          updated_at?: string;
          value: string;
          value_raw?: string | null;
          verified_at?: string | null;
        };
        Update: {
          contact_id?: string;
          created_at?: string;
          created_by?: string | null;
          display_masked?: string;
          id?: string;
          is_primary?: boolean;
          is_valid?: boolean;
          showroom_id?: string;
          source?: string | null;
          type?: string;
          updated_at?: string;
          value?: string;
          value_raw?: string | null;
          verified_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "contact_identities_contact_id_fkey";
            columns: ["contact_id"];
            isOneToOne: false;
            referencedRelation: "contacts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "contact_identities_contact_id_fkey";
            columns: ["contact_id"];
            isOneToOne: false;
            referencedRelation: "customer_list";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "contact_identities_showroom_id_fkey";
            columns: ["showroom_id"];
            isOneToOne: false;
            referencedRelation: "showrooms";
            referencedColumns: ["id"];
          },
        ];
      };
      contact_notes: {
        Row: {
          contact_id: string;
          created_at: string;
          created_by: string | null;
          deleted_at: string | null;
          id: string;
          pinned: boolean;
          showroom_id: string;
          text: string;
          updated_at: string;
        };
        Insert: {
          contact_id: string;
          created_at?: string;
          created_by?: string | null;
          deleted_at?: string | null;
          id?: string;
          pinned?: boolean;
          showroom_id: string;
          text: string;
          updated_at?: string;
        };
        Update: {
          contact_id?: string;
          created_at?: string;
          created_by?: string | null;
          deleted_at?: string | null;
          id?: string;
          pinned?: boolean;
          showroom_id?: string;
          text?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "contact_notes_contact_id_fkey";
            columns: ["contact_id"];
            isOneToOne: false;
            referencedRelation: "contacts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "contact_notes_contact_id_fkey";
            columns: ["contact_id"];
            isOneToOne: false;
            referencedRelation: "customer_list";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "contact_notes_showroom_id_fkey";
            columns: ["showroom_id"];
            isOneToOne: false;
            referencedRelation: "showrooms";
            referencedColumns: ["id"];
          },
        ];
      };
      contact_tags: {
        Row: {
          contact_id: string;
          created_at: string;
          created_by: string | null;
          showroom_id: string;
          tag_id: string;
        };
        Insert: {
          contact_id: string;
          created_at?: string;
          created_by?: string | null;
          showroom_id: string;
          tag_id: string;
        };
        Update: {
          contact_id?: string;
          created_at?: string;
          created_by?: string | null;
          showroom_id?: string;
          tag_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "contact_tags_contact_id_fkey";
            columns: ["contact_id"];
            isOneToOne: false;
            referencedRelation: "contacts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "contact_tags_contact_id_fkey";
            columns: ["contact_id"];
            isOneToOne: false;
            referencedRelation: "customer_list";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "contact_tags_showroom_id_fkey";
            columns: ["showroom_id"];
            isOneToOne: false;
            referencedRelation: "showrooms";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "contact_tags_tag_id_fkey";
            columns: ["tag_id"];
            isOneToOne: false;
            referencedRelation: "tags";
            referencedColumns: ["id"];
          },
        ];
      };
      contacts: {
        Row: {
          city: string | null;
          contact_via_contact_id: string | null;
          country_of_residence: string;
          created_at: string;
          created_by: string | null;
          deleted_at: string | null;
          full_name: string;
          household_id: string | null;
          id: string;
          lifecycle_stage: string;
          province: string | null;
          relation_in_household: string | null;
          showroom_id: string;
          updated_at: string;
        };
        Insert: {
          city?: string | null;
          contact_via_contact_id?: string | null;
          country_of_residence?: string;
          created_at?: string;
          created_by?: string | null;
          deleted_at?: string | null;
          full_name: string;
          household_id?: string | null;
          id?: string;
          lifecycle_stage?: string;
          province?: string | null;
          relation_in_household?: string | null;
          showroom_id: string;
          updated_at?: string;
        };
        Update: {
          city?: string | null;
          contact_via_contact_id?: string | null;
          country_of_residence?: string;
          created_at?: string;
          created_by?: string | null;
          deleted_at?: string | null;
          full_name?: string;
          household_id?: string | null;
          id?: string;
          lifecycle_stage?: string;
          province?: string | null;
          relation_in_household?: string | null;
          showroom_id?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "contacts_contact_via_contact_id_fkey";
            columns: ["contact_via_contact_id"];
            isOneToOne: false;
            referencedRelation: "contacts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "contacts_contact_via_contact_id_fkey";
            columns: ["contact_via_contact_id"];
            isOneToOne: false;
            referencedRelation: "customer_list";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "contacts_household_id_fkey";
            columns: ["household_id"];
            isOneToOne: false;
            referencedRelation: "households";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "contacts_showroom_id_fkey";
            columns: ["showroom_id"];
            isOneToOne: false;
            referencedRelation: "showrooms";
            referencedColumns: ["id"];
          },
        ];
      };
      content_items: {
        Row: {
          campaign_id: string | null;
          channel: string;
          created_at: string;
          created_by: string | null;
          deleted_at: string | null;
          draft_url: string | null;
          format: string;
          id: string;
          market: string | null;
          note: string | null;
          owner_id: string | null;
          position: number;
          post_url: string | null;
          product: string | null;
          publish_at: string | null;
          published_at: string | null;
          review_checks: NonNullable<Json>;
          showroom_id: string;
          status: string;
          title: string;
          updated_at: string;
          check_content_stage: undefined | null;
        };
        Insert: {
          campaign_id?: string | null;
          channel: string;
          created_at?: string;
          created_by?: string | null;
          deleted_at?: string | null;
          draft_url?: string | null;
          format: string;
          id?: string;
          market?: string | null;
          note?: string | null;
          owner_id?: string | null;
          position?: number;
          post_url?: string | null;
          product?: string | null;
          publish_at?: string | null;
          published_at?: string | null;
          review_checks?: NonNullable<Json>;
          showroom_id: string;
          status?: string;
          title: string;
          updated_at?: string;
        };
        Update: {
          campaign_id?: string | null;
          channel?: string;
          created_at?: string;
          created_by?: string | null;
          deleted_at?: string | null;
          draft_url?: string | null;
          format?: string;
          id?: string;
          market?: string | null;
          note?: string | null;
          owner_id?: string | null;
          position?: number;
          post_url?: string | null;
          product?: string | null;
          publish_at?: string | null;
          published_at?: string | null;
          review_checks?: NonNullable<Json>;
          showroom_id?: string;
          status?: string;
          title?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "content_items_campaign_id_fkey";
            columns: ["campaign_id"];
            isOneToOne: false;
            referencedRelation: "campaigns";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "content_items_owner_id_fkey";
            columns: ["owner_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "content_items_showroom_id_fkey";
            columns: ["showroom_id"];
            isOneToOne: false;
            referencedRelation: "showrooms";
            referencedColumns: ["id"];
          },
        ];
      };
      conversations: {
        Row: {
          ai_pause_reason: string | null;
          ai_paused_at: string | null;
          ai_paused_by: string | null;
          assigned_at: string | null;
          assigned_to: string | null;
          avatar_checked_at: string | null;
          avatar_url: string | null;
          channel: string;
          contact_id: string | null;
          created_at: string;
          created_by: string | null;
          display_name: string | null;
          done_at: string | null;
          done_by: string | null;
          external_user_id: string;
          id: string;
          last_inbound_at: string | null;
          last_message_at: string | null;
          lead_id: string | null;
          page_id: string;
          showroom_id: string;
          status: string;
          unread_count: number;
          updated_at: string;
          ai_channel_block: string | null;
          ai_handles: boolean | null;
          can_see_conversation: boolean | null;
        };
        Insert: {
          ai_pause_reason?: string | null;
          ai_paused_at?: string | null;
          ai_paused_by?: string | null;
          assigned_at?: string | null;
          assigned_to?: string | null;
          avatar_checked_at?: string | null;
          avatar_url?: string | null;
          channel: string;
          contact_id?: string | null;
          created_at?: string;
          created_by?: string | null;
          display_name?: string | null;
          done_at?: string | null;
          done_by?: string | null;
          external_user_id: string;
          id?: string;
          last_inbound_at?: string | null;
          last_message_at?: string | null;
          lead_id?: string | null;
          page_id: string;
          showroom_id: string;
          status?: string;
          unread_count?: number;
          updated_at?: string;
        };
        Update: {
          ai_pause_reason?: string | null;
          ai_paused_at?: string | null;
          ai_paused_by?: string | null;
          assigned_at?: string | null;
          assigned_to?: string | null;
          avatar_checked_at?: string | null;
          avatar_url?: string | null;
          channel?: string;
          contact_id?: string | null;
          created_at?: string;
          created_by?: string | null;
          display_name?: string | null;
          done_at?: string | null;
          done_by?: string | null;
          external_user_id?: string;
          id?: string;
          last_inbound_at?: string | null;
          last_message_at?: string | null;
          lead_id?: string | null;
          page_id?: string;
          showroom_id?: string;
          status?: string;
          unread_count?: number;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "conversations_ai_paused_by_fkey";
            columns: ["ai_paused_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "conversations_assigned_to_fkey";
            columns: ["assigned_to"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "conversations_contact_id_fkey";
            columns: ["contact_id"];
            isOneToOne: false;
            referencedRelation: "contacts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "conversations_contact_id_fkey";
            columns: ["contact_id"];
            isOneToOne: false;
            referencedRelation: "customer_list";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "conversations_lead_id_fkey";
            columns: ["lead_id"];
            isOneToOne: false;
            referencedRelation: "leads";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "conversations_showroom_id_fkey";
            columns: ["showroom_id"];
            isOneToOne: false;
            referencedRelation: "showrooms";
            referencedColumns: ["id"];
          },
        ];
      };
      creator_channels: {
        Row: {
          created_at: string;
          created_by: string | null;
          creator_id: string;
          followers: number;
          handle: string;
          id: string;
          platform: string;
          showroom_id: string;
          sort: number;
          updated_at: string;
          url: string | null;
        };
        Insert: {
          created_at?: string;
          created_by?: string | null;
          creator_id: string;
          followers?: number;
          handle: string;
          id?: string;
          platform: string;
          showroom_id: string;
          sort?: number;
          updated_at?: string;
          url?: string | null;
        };
        Update: {
          created_at?: string;
          created_by?: string | null;
          creator_id?: string;
          followers?: number;
          handle?: string;
          id?: string;
          platform?: string;
          showroom_id?: string;
          sort?: number;
          updated_at?: string;
          url?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "creator_channels_creator_id_fkey";
            columns: ["creator_id"];
            isOneToOne: false;
            referencedRelation: "creators";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "creator_channels_showroom_id_fkey";
            columns: ["showroom_id"];
            isOneToOne: false;
            referencedRelation: "showrooms";
            referencedColumns: ["id"];
          },
        ];
      };
      creators: {
        Row: {
          audience_market: string | null;
          created_at: string;
          created_by: string | null;
          deleted_at: string | null;
          display_name: string;
          id: string;
          kind: string;
          lives_in: string | null;
          note: string | null;
          owner_id: string | null;
          real_name: string | null;
          showroom_id: string;
          status: string;
          topics: string[];
          tracking_code: string;
          updated_at: string;
        };
        Insert: {
          audience_market?: string | null;
          created_at?: string;
          created_by?: string | null;
          deleted_at?: string | null;
          display_name: string;
          id?: string;
          kind?: string;
          lives_in?: string | null;
          note?: string | null;
          owner_id?: string | null;
          real_name?: string | null;
          showroom_id: string;
          status?: string;
          topics?: string[];
          tracking_code: string;
          updated_at?: string;
        };
        Update: {
          audience_market?: string | null;
          created_at?: string;
          created_by?: string | null;
          deleted_at?: string | null;
          display_name?: string;
          id?: string;
          kind?: string;
          lives_in?: string | null;
          note?: string | null;
          owner_id?: string | null;
          real_name?: string | null;
          showroom_id?: string;
          status?: string;
          topics?: string[];
          tracking_code?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "creators_owner_id_fkey";
            columns: ["owner_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "creators_showroom_id_fkey";
            columns: ["showroom_id"];
            isOneToOne: false;
            referencedRelation: "showrooms";
            referencedColumns: ["id"];
          },
        ];
      };
      customer_lifecycle: {
        Row: {
          contact_id: string;
          flags: string[];
          last_interaction_at: string | null;
          open_tasks: number;
          orders_count: number;
          owned_products: NonNullable<Json>;
          owner_id: string | null;
          showroom_id: string;
          stage: string;
          stage_since: string;
          total_paid: number;
          updated_at: string;
        };
        Insert: {
          contact_id: string;
          flags?: string[];
          last_interaction_at?: string | null;
          open_tasks?: number;
          orders_count?: number;
          owned_products?: NonNullable<Json>;
          owner_id?: string | null;
          showroom_id: string;
          stage: string;
          stage_since?: string;
          total_paid?: number;
          updated_at?: string;
        };
        Update: {
          contact_id?: string;
          flags?: string[];
          last_interaction_at?: string | null;
          open_tasks?: number;
          orders_count?: number;
          owned_products?: NonNullable<Json>;
          owner_id?: string | null;
          showroom_id?: string;
          stage?: string;
          stage_since?: string;
          total_paid?: number;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "customer_lifecycle_contact_id_fkey";
            columns: ["contact_id"];
            isOneToOne: true;
            referencedRelation: "contacts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "customer_lifecycle_contact_id_fkey";
            columns: ["contact_id"];
            isOneToOne: true;
            referencedRelation: "customer_list";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "customer_lifecycle_owner_id_fkey";
            columns: ["owner_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "customer_lifecycle_showroom_id_fkey";
            columns: ["showroom_id"];
            isOneToOne: false;
            referencedRelation: "showrooms";
            referencedColumns: ["id"];
          },
        ];
      };
      deliveries: {
        Row: {
          crew_note: string | null;
          handover_sent_at: string | null;
          installed_at: string | null;
          order_id: string;
          scheduled_on: string | null;
          showroom_id: string;
          updated_at: string;
          updated_by: string | null;
        };
        Insert: {
          crew_note?: string | null;
          handover_sent_at?: string | null;
          installed_at?: string | null;
          order_id: string;
          scheduled_on?: string | null;
          showroom_id: string;
          updated_at?: string;
          updated_by?: string | null;
        };
        Update: {
          crew_note?: string | null;
          handover_sent_at?: string | null;
          installed_at?: string | null;
          order_id?: string;
          scheduled_on?: string | null;
          showroom_id?: string;
          updated_at?: string;
          updated_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "deliveries_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: true;
            referencedRelation: "orders";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "deliveries_showroom_id_fkey";
            columns: ["showroom_id"];
            isOneToOne: false;
            referencedRelation: "showrooms";
            referencedColumns: ["id"];
          },
        ];
      };
      discount_limits: {
        Row: {
          max_pct: number;
          role_id: string;
          showroom_id: string;
          updated_at: string;
        };
        Insert: {
          max_pct: number;
          role_id: string;
          showroom_id: string;
          updated_at?: string;
        };
        Update: {
          max_pct?: number;
          role_id?: string;
          showroom_id?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "discount_limits_role_id_fkey";
            columns: ["role_id"];
            isOneToOne: false;
            referencedRelation: "roles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "discount_limits_showroom_id_fkey";
            columns: ["showroom_id"];
            isOneToOne: false;
            referencedRelation: "showrooms";
            referencedColumns: ["id"];
          },
        ];
      };
      duty_sessions: {
        Row: {
          created_at: string;
          end_source: string | null;
          ended_at: string | null;
          ended_by: string | null;
          id: string;
          showroom_id: string;
          start_source: string;
          started_at: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          end_source?: string | null;
          ended_at?: string | null;
          ended_by?: string | null;
          id?: string;
          showroom_id: string;
          start_source?: string;
          started_at?: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          end_source?: string | null;
          ended_at?: string | null;
          ended_by?: string | null;
          id?: string;
          showroom_id?: string;
          start_source?: string;
          started_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "duty_sessions_showroom_id_fkey";
            columns: ["showroom_id"];
            isOneToOne: false;
            referencedRelation: "showrooms";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "duty_sessions_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      events: {
        Row: {
          actor_id: string | null;
          actor_type: string;
          contact_id: string | null;
          household_id: string | null;
          id: number;
          lead_id: string | null;
          occurred_at: string;
          order_id: string | null;
          payload: NonNullable<Json>;
          showroom_id: string;
          type: string;
        };
        Insert: {
          actor_id?: string | null;
          actor_type?: string;
          contact_id?: string | null;
          household_id?: string | null;
          id?: never;
          lead_id?: string | null;
          occurred_at?: string;
          order_id?: string | null;
          payload?: NonNullable<Json>;
          showroom_id: string;
          type: string;
        };
        Update: {
          actor_id?: string | null;
          actor_type?: string;
          contact_id?: string | null;
          household_id?: string | null;
          id?: never;
          lead_id?: string | null;
          occurred_at?: string;
          order_id?: string | null;
          payload?: NonNullable<Json>;
          showroom_id?: string;
          type?: string;
        };
        Relationships: [
          {
            foreignKeyName: "events_contact_id_fkey";
            columns: ["contact_id"];
            isOneToOne: false;
            referencedRelation: "contacts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "events_contact_id_fkey";
            columns: ["contact_id"];
            isOneToOne: false;
            referencedRelation: "customer_list";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "events_household_id_fkey";
            columns: ["household_id"];
            isOneToOne: false;
            referencedRelation: "households";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "events_lead_id_fkey";
            columns: ["lead_id"];
            isOneToOne: false;
            referencedRelation: "leads";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "events_showroom_id_fkey";
            columns: ["showroom_id"];
            isOneToOne: false;
            referencedRelation: "showrooms";
            referencedColumns: ["id"];
          },
        ];
      };
      households: {
        Row: {
          created_at: string;
          created_by: string | null;
          deleted_at: string | null;
          display_name: string;
          district: string | null;
          id: string;
          note: string | null;
          province: string | null;
          showroom_id: string;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          created_by?: string | null;
          deleted_at?: string | null;
          display_name: string;
          district?: string | null;
          id?: string;
          note?: string | null;
          province?: string | null;
          showroom_id: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          created_by?: string | null;
          deleted_at?: string | null;
          display_name?: string;
          district?: string | null;
          id?: string;
          note?: string | null;
          province?: string | null;
          showroom_id?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "households_showroom_id_fkey";
            columns: ["showroom_id"];
            isOneToOne: false;
            referencedRelation: "showrooms";
            referencedColumns: ["id"];
          },
        ];
      };
      important_dates: {
        Row: {
          contact_id: string;
          created_at: string;
          created_by: string | null;
          date: string;
          id: string;
          recurring_yearly: boolean;
          showroom_id: string;
          source: string | null;
          type: string;
          updated_at: string;
        };
        Insert: {
          contact_id: string;
          created_at?: string;
          created_by?: string | null;
          date: string;
          id?: string;
          recurring_yearly?: boolean;
          showroom_id: string;
          source?: string | null;
          type: string;
          updated_at?: string;
        };
        Update: {
          contact_id?: string;
          created_at?: string;
          created_by?: string | null;
          date?: string;
          id?: string;
          recurring_yearly?: boolean;
          showroom_id?: string;
          source?: string | null;
          type?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "important_dates_contact_id_fkey";
            columns: ["contact_id"];
            isOneToOne: false;
            referencedRelation: "contacts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "important_dates_contact_id_fkey";
            columns: ["contact_id"];
            isOneToOne: false;
            referencedRelation: "customer_list";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "important_dates_showroom_id_fkey";
            columns: ["showroom_id"];
            isOneToOne: false;
            referencedRelation: "showrooms";
            referencedColumns: ["id"];
          },
        ];
      };
      integration_secrets: {
        Row: {
          created_at: string;
          id: string;
          integration_key: string;
          name: string;
          showroom_id: string;
          updated_at: string;
          updated_by: string | null;
          vault_secret_id: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          integration_key: string;
          name: string;
          showroom_id: string;
          updated_at?: string;
          updated_by?: string | null;
          vault_secret_id: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          integration_key?: string;
          name?: string;
          showroom_id?: string;
          updated_at?: string;
          updated_by?: string | null;
          vault_secret_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "integration_secrets_showroom_id_fkey";
            columns: ["showroom_id"];
            isOneToOne: false;
            referencedRelation: "showrooms";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "integration_secrets_updated_by_fkey";
            columns: ["updated_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      integration_sync_state: {
        Row: {
          created_at: string;
          cursor_at: string | null;
          key: string;
          last_result: NonNullable<Json>;
          last_run_at: string | null;
          showroom_id: string;
          start_at: string | null;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          cursor_at?: string | null;
          key: string;
          last_result?: NonNullable<Json>;
          last_run_at?: string | null;
          showroom_id: string;
          start_at?: string | null;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          cursor_at?: string | null;
          key?: string;
          last_result?: NonNullable<Json>;
          last_run_at?: string | null;
          showroom_id?: string;
          start_at?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "integration_sync_state_showroom_id_fkey";
            columns: ["showroom_id"];
            isOneToOne: false;
            referencedRelation: "showrooms";
            referencedColumns: ["id"];
          },
        ];
      };
      integrations: {
        Row: {
          config: NonNullable<Json>;
          connected_at: string | null;
          connected_by: string | null;
          created_at: string;
          enabled: boolean;
          id: string;
          key: string;
          last_error: string | null;
          last_error_at: string | null;
          last_event_at: string | null;
          last_success_at: string | null;
          prerequisites_done: NonNullable<Json>;
          refresh_lock_until: string | null;
          reply_mode: string | null;
          secret_ref: string | null;
          showroom_id: string;
          status: string;
          token_expires_at: string | null;
          updated_at: string;
        };
        Insert: {
          config?: NonNullable<Json>;
          connected_at?: string | null;
          connected_by?: string | null;
          created_at?: string;
          enabled?: boolean;
          id?: string;
          key: string;
          last_error?: string | null;
          last_error_at?: string | null;
          last_event_at?: string | null;
          last_success_at?: string | null;
          prerequisites_done?: NonNullable<Json>;
          refresh_lock_until?: string | null;
          reply_mode?: string | null;
          secret_ref?: string | null;
          showroom_id: string;
          status?: string;
          token_expires_at?: string | null;
          updated_at?: string;
        };
        Update: {
          config?: NonNullable<Json>;
          connected_at?: string | null;
          connected_by?: string | null;
          created_at?: string;
          enabled?: boolean;
          id?: string;
          key?: string;
          last_error?: string | null;
          last_error_at?: string | null;
          last_event_at?: string | null;
          last_success_at?: string | null;
          prerequisites_done?: NonNullable<Json>;
          refresh_lock_until?: string | null;
          reply_mode?: string | null;
          secret_ref?: string | null;
          showroom_id?: string;
          status?: string;
          token_expires_at?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "integrations_showroom_id_fkey";
            columns: ["showroom_id"];
            isOneToOne: false;
            referencedRelation: "showrooms";
            referencedColumns: ["id"];
          },
        ];
      };
      invite_links: {
        Row: {
          created_at: string;
          created_by: string;
          expires_at: string;
          id: string;
          note: string | null;
          revoked_at: string | null;
          revoked_by: string | null;
          role_id: string;
          showroom_id: string;
          token_hash: string;
          updated_at: string;
          used_at: string | null;
          used_by: string | null;
        };
        Insert: {
          created_at?: string;
          created_by: string;
          expires_at: string;
          id?: string;
          note?: string | null;
          revoked_at?: string | null;
          revoked_by?: string | null;
          role_id: string;
          showroom_id: string;
          token_hash: string;
          updated_at?: string;
          used_at?: string | null;
          used_by?: string | null;
        };
        Update: {
          created_at?: string;
          created_by?: string;
          expires_at?: string;
          id?: string;
          note?: string | null;
          revoked_at?: string | null;
          revoked_by?: string | null;
          role_id?: string;
          showroom_id?: string;
          token_hash?: string;
          updated_at?: string;
          used_at?: string | null;
          used_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "invite_links_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "invite_links_revoked_by_fkey";
            columns: ["revoked_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "invite_links_role_id_fkey";
            columns: ["role_id"];
            isOneToOne: false;
            referencedRelation: "roles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "invite_links_showroom_id_fkey";
            columns: ["showroom_id"];
            isOneToOne: false;
            referencedRelation: "showrooms";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "invite_links_used_by_fkey";
            columns: ["used_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      jobs: {
        Row: {
          attempts: number;
          created_at: string;
          id: number;
          last_error: string | null;
          payload: NonNullable<Json>;
          run_at: string;
          showroom_id: string | null;
          status: string;
          type: string;
          updated_at: string;
        };
        Insert: {
          attempts?: number;
          created_at?: string;
          id?: never;
          last_error?: string | null;
          payload?: NonNullable<Json>;
          run_at?: string;
          showroom_id?: string | null;
          status?: string;
          type: string;
          updated_at?: string;
        };
        Update: {
          attempts?: number;
          created_at?: string;
          id?: never;
          last_error?: string | null;
          payload?: NonNullable<Json>;
          run_at?: string;
          showroom_id?: string | null;
          status?: string;
          type?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "jobs_showroom_id_fkey";
            columns: ["showroom_id"];
            isOneToOne: false;
            referencedRelation: "showrooms";
            referencedColumns: ["id"];
          },
        ];
      };
      landing_lead_log: {
        Row: {
          created_at: string;
          id: string;
          ip_hash: string;
          landing_page_id: string;
          lead_id: string | null;
          result: string;
          showroom_id: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          ip_hash: string;
          landing_page_id: string;
          lead_id?: string | null;
          result: string;
          showroom_id: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          ip_hash?: string;
          landing_page_id?: string;
          lead_id?: string | null;
          result?: string;
          showroom_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "landing_lead_log_landing_page_id_fkey";
            columns: ["landing_page_id"];
            isOneToOne: false;
            referencedRelation: "landing_pages";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "landing_lead_log_lead_id_fkey";
            columns: ["lead_id"];
            isOneToOne: false;
            referencedRelation: "leads";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "landing_lead_log_showroom_id_fkey";
            columns: ["showroom_id"];
            isOneToOne: false;
            referencedRelation: "showrooms";
            referencedColumns: ["id"];
          },
        ];
      };
      landing_pages: {
        Row: {
          created_at: string;
          created_by: string | null;
          html: string | null;
          html_updated_at: string | null;
          html_updated_by: string | null;
          id: string;
          settings: NonNullable<Json>;
          showroom_id: string;
          slug: string;
          status: string;
          title: string;
          updated_at: string;
          updated_by: string | null;
        };
        Insert: {
          created_at?: string;
          created_by?: string | null;
          html?: string | null;
          html_updated_at?: string | null;
          html_updated_by?: string | null;
          id?: string;
          settings?: NonNullable<Json>;
          showroom_id: string;
          slug: string;
          status?: string;
          title: string;
          updated_at?: string;
          updated_by?: string | null;
        };
        Update: {
          created_at?: string;
          created_by?: string | null;
          html?: string | null;
          html_updated_at?: string | null;
          html_updated_by?: string | null;
          id?: string;
          settings?: NonNullable<Json>;
          showroom_id?: string;
          slug?: string;
          status?: string;
          title?: string;
          updated_at?: string;
          updated_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "landing_pages_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "landing_pages_html_updated_by_fkey";
            columns: ["html_updated_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "landing_pages_showroom_id_fkey";
            columns: ["showroom_id"];
            isOneToOne: false;
            referencedRelation: "showrooms";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "landing_pages_updated_by_fkey";
            columns: ["updated_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      lead_sources: {
        Row: {
          created_at: string;
          created_by: string | null;
          id: string;
          is_active: boolean;
          key: string;
          label: string;
          showroom_id: string;
          sort: number;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          created_by?: string | null;
          id?: string;
          is_active?: boolean;
          key: string;
          label: string;
          showroom_id: string;
          sort?: number;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          created_by?: string | null;
          id?: string;
          is_active?: boolean;
          key?: string;
          label?: string;
          showroom_id?: string;
          sort?: number;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "lead_sources_showroom_id_fkey";
            columns: ["showroom_id"];
            isOneToOne: false;
            referencedRelation: "showrooms";
            referencedColumns: ["id"];
          },
        ];
      };
      leads: {
        Row: {
          assigned_at: string | null;
          assigned_to: string | null;
          budget_range_id: string | null;
          contact_id: string;
          created_at: string;
          created_by: string | null;
          creator_id: string | null;
          deleted_at: string | null;
          first_contact_at: string | null;
          flags: string[];
          id: string;
          keep_surprise: boolean;
          lost_reason_id: string | null;
          occasion_date: string | null;
          occasion_id: string | null;
          product_interest_id: string | null;
          recipient_contact_id: string | null;
          recipient_province: string | null;
          score: number;
          showroom_id: string;
          sla_alerted_at: string | null;
          sla_due_at: string | null;
          source: string;
          source_detail: NonNullable<Json>;
          stage: string;
          updated_at: string;
          window_wait_until: string | null;
          assert_lead_editor: string | null;
        };
        Insert: {
          assigned_at?: string | null;
          assigned_to?: string | null;
          budget_range_id?: string | null;
          contact_id: string;
          created_at?: string;
          created_by?: string | null;
          creator_id?: string | null;
          deleted_at?: string | null;
          first_contact_at?: string | null;
          flags?: string[];
          id?: string;
          keep_surprise?: boolean;
          lost_reason_id?: string | null;
          occasion_date?: string | null;
          occasion_id?: string | null;
          product_interest_id?: string | null;
          recipient_contact_id?: string | null;
          recipient_province?: string | null;
          score?: number;
          showroom_id: string;
          sla_alerted_at?: string | null;
          sla_due_at?: string | null;
          source: string;
          source_detail?: NonNullable<Json>;
          stage?: string;
          updated_at?: string;
          window_wait_until?: string | null;
        };
        Update: {
          assigned_at?: string | null;
          assigned_to?: string | null;
          budget_range_id?: string | null;
          contact_id?: string;
          created_at?: string;
          created_by?: string | null;
          creator_id?: string | null;
          deleted_at?: string | null;
          first_contact_at?: string | null;
          flags?: string[];
          id?: string;
          keep_surprise?: boolean;
          lost_reason_id?: string | null;
          occasion_date?: string | null;
          occasion_id?: string | null;
          product_interest_id?: string | null;
          recipient_contact_id?: string | null;
          recipient_province?: string | null;
          score?: number;
          showroom_id?: string;
          sla_alerted_at?: string | null;
          sla_due_at?: string | null;
          source?: string;
          source_detail?: NonNullable<Json>;
          stage?: string;
          updated_at?: string;
          window_wait_until?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "leads_assigned_to_fkey";
            columns: ["assigned_to"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "leads_budget_range_id_fkey";
            columns: ["budget_range_id"];
            isOneToOne: false;
            referencedRelation: "budget_ranges";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "leads_contact_id_fkey";
            columns: ["contact_id"];
            isOneToOne: false;
            referencedRelation: "contacts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "leads_contact_id_fkey";
            columns: ["contact_id"];
            isOneToOne: false;
            referencedRelation: "customer_list";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "leads_creator_id_fkey";
            columns: ["creator_id"];
            isOneToOne: false;
            referencedRelation: "creators";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "leads_lost_reason_id_fkey";
            columns: ["lost_reason_id"];
            isOneToOne: false;
            referencedRelation: "lost_reasons";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "leads_occasion_id_fkey";
            columns: ["occasion_id"];
            isOneToOne: false;
            referencedRelation: "occasions";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "leads_recipient_contact_id_fkey";
            columns: ["recipient_contact_id"];
            isOneToOne: false;
            referencedRelation: "contacts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "leads_recipient_contact_id_fkey";
            columns: ["recipient_contact_id"];
            isOneToOne: false;
            referencedRelation: "customer_list";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "leads_showroom_id_fkey";
            columns: ["showroom_id"];
            isOneToOne: false;
            referencedRelation: "showrooms";
            referencedColumns: ["id"];
          },
        ];
      };
      lost_reasons: {
        Row: {
          created_at: string;
          created_by: string | null;
          id: string;
          is_active: boolean;
          key: string;
          label: string;
          showroom_id: string;
          sort: number;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          created_by?: string | null;
          id?: string;
          is_active?: boolean;
          key: string;
          label: string;
          showroom_id: string;
          sort?: number;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          created_by?: string | null;
          id?: string;
          is_active?: boolean;
          key?: string;
          label?: string;
          showroom_id?: string;
          sort?: number;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "lost_reasons_showroom_id_fkey";
            columns: ["showroom_id"];
            isOneToOne: false;
            referencedRelation: "showrooms";
            referencedColumns: ["id"];
          },
        ];
      };
      markets: {
        Row: {
          allowed_channels: string[];
          call_windows: NonNullable<Json>;
          color_token: string;
          country_code: string;
          created_at: string;
          created_by: string | null;
          id: string;
          is_active: boolean;
          name: string;
          showroom_id: string;
          sort: number;
          timezone: string;
          updated_at: string;
        };
        Insert: {
          allowed_channels?: string[];
          call_windows?: NonNullable<Json>;
          color_token?: string;
          country_code: string;
          created_at?: string;
          created_by?: string | null;
          id?: string;
          is_active?: boolean;
          name: string;
          showroom_id: string;
          sort?: number;
          timezone: string;
          updated_at?: string;
        };
        Update: {
          allowed_channels?: string[];
          call_windows?: NonNullable<Json>;
          color_token?: string;
          country_code?: string;
          created_at?: string;
          created_by?: string | null;
          id?: string;
          is_active?: boolean;
          name?: string;
          showroom_id?: string;
          sort?: number;
          timezone?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "markets_showroom_id_fkey";
            columns: ["showroom_id"];
            isOneToOne: false;
            referencedRelation: "showrooms";
            referencedColumns: ["id"];
          },
        ];
      };
      messages: {
        Row: {
          ai_run_id: string | null;
          attachments: NonNullable<Json>;
          conversation_id: string;
          created_at: string;
          direction: string;
          error: string | null;
          external_message_id: string | null;
          id: string;
          occurred_at: string;
          sent_by: string | null;
          sent_via: string | null;
          showroom_id: string;
          status: string;
          tag: string | null;
          text: string | null;
        };
        Insert: {
          ai_run_id?: string | null;
          attachments?: NonNullable<Json>;
          conversation_id: string;
          created_at?: string;
          direction: string;
          error?: string | null;
          external_message_id?: string | null;
          id?: string;
          occurred_at?: string;
          sent_by?: string | null;
          sent_via?: string | null;
          showroom_id: string;
          status?: string;
          tag?: string | null;
          text?: string | null;
        };
        Update: {
          ai_run_id?: string | null;
          attachments?: NonNullable<Json>;
          conversation_id?: string;
          created_at?: string;
          direction?: string;
          error?: string | null;
          external_message_id?: string | null;
          id?: string;
          occurred_at?: string;
          sent_by?: string | null;
          sent_via?: string | null;
          showroom_id?: string;
          status?: string;
          tag?: string | null;
          text?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "messages_ai_run_id_fkey";
            columns: ["ai_run_id"];
            isOneToOne: false;
            referencedRelation: "ai_runs";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "messages_conversation_id_fkey";
            columns: ["conversation_id"];
            isOneToOne: false;
            referencedRelation: "conversations";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "messages_showroom_id_fkey";
            columns: ["showroom_id"];
            isOneToOne: false;
            referencedRelation: "showrooms";
            referencedColumns: ["id"];
          },
        ];
      };
      notification_prefs: {
        Row: {
          created_at: string;
          created_by: string | null;
          events: NonNullable<Json>;
          level: string;
          quiet_from: string | null;
          quiet_on: boolean;
          quiet_to: string | null;
          showroom_id: string;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          created_by?: string | null;
          events?: NonNullable<Json>;
          level?: string;
          quiet_from?: string | null;
          quiet_on?: boolean;
          quiet_to?: string | null;
          showroom_id: string;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          created_by?: string | null;
          events?: NonNullable<Json>;
          level?: string;
          quiet_from?: string | null;
          quiet_on?: boolean;
          quiet_to?: string | null;
          showroom_id?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "notification_prefs_showroom_id_fkey";
            columns: ["showroom_id"];
            isOneToOne: false;
            referencedRelation: "showrooms";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "notification_prefs_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: true;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      notifications: {
        Row: {
          created_at: string;
          id: string;
          link: string | null;
          read_at: string | null;
          showroom_id: string;
          title: string;
          type: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          link?: string | null;
          read_at?: string | null;
          showroom_id: string;
          title: string;
          type: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          link?: string | null;
          read_at?: string | null;
          showroom_id?: string;
          title?: string;
          type?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "notifications_showroom_id_fkey";
            columns: ["showroom_id"];
            isOneToOne: false;
            referencedRelation: "showrooms";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "notifications_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      occasions: {
        Row: {
          created_at: string;
          created_by: string | null;
          id: string;
          is_active: boolean;
          key: string;
          label: string;
          showroom_id: string;
          sort: number;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          created_by?: string | null;
          id?: string;
          is_active?: boolean;
          key: string;
          label: string;
          showroom_id: string;
          sort?: number;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          created_by?: string | null;
          id?: string;
          is_active?: boolean;
          key?: string;
          label?: string;
          showroom_id?: string;
          sort?: number;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "occasions_showroom_id_fkey";
            columns: ["showroom_id"];
            isOneToOne: false;
            referencedRelation: "showrooms";
            referencedColumns: ["id"];
          },
        ];
      };
      order_counters: {
        Row: {
          last_no: number;
          period: string;
          showroom_id: string;
        };
        Insert: {
          last_no?: number;
          period: string;
          showroom_id: string;
        };
        Update: {
          last_no?: number;
          period?: string;
          showroom_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "order_counters_showroom_id_fkey";
            columns: ["showroom_id"];
            isOneToOne: false;
            referencedRelation: "showrooms";
            referencedColumns: ["id"];
          },
        ];
      };
      order_items: {
        Row: {
          combo_id: string | null;
          created_at: string;
          discount: number;
          id: string;
          is_gift: boolean;
          line_total: number;
          name: string;
          order_id: string;
          qty: number;
          serial_unit_id: string | null;
          showroom_id: string;
          sku: string;
          unit_price: number;
          variant_id: string;
        };
        Insert: {
          combo_id?: string | null;
          created_at?: string;
          discount?: number;
          id?: string;
          is_gift?: boolean;
          line_total: number;
          name: string;
          order_id: string;
          qty: number;
          serial_unit_id?: string | null;
          showroom_id: string;
          sku: string;
          unit_price: number;
          variant_id: string;
        };
        Update: {
          combo_id?: string | null;
          created_at?: string;
          discount?: number;
          id?: string;
          is_gift?: boolean;
          line_total?: number;
          name?: string;
          order_id?: string;
          qty?: number;
          serial_unit_id?: string | null;
          showroom_id?: string;
          sku?: string;
          unit_price?: number;
          variant_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "order_items_combo_fk";
            columns: ["combo_id"];
            isOneToOne: false;
            referencedRelation: "combos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "order_items_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "orders";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "order_items_showroom_id_fkey";
            columns: ["showroom_id"];
            isOneToOne: false;
            referencedRelation: "showrooms";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "order_items_variant_id_fkey";
            columns: ["variant_id"];
            isOneToOne: false;
            referencedRelation: "product_variants";
            referencedColumns: ["id"];
          },
        ];
      };
      order_policy_applications: {
        Row: {
          benefit: string | null;
          id: string;
          name: string;
          order_id: string;
          policy_id: string;
          policy_version: number;
          showroom_id: string;
          type: string;
        };
        Insert: {
          benefit?: string | null;
          id?: string;
          name: string;
          order_id: string;
          policy_id: string;
          policy_version: number;
          showroom_id: string;
          type: string;
        };
        Update: {
          benefit?: string | null;
          id?: string;
          name?: string;
          order_id?: string;
          policy_id?: string;
          policy_version?: number;
          showroom_id?: string;
          type?: string;
        };
        Relationships: [
          {
            foreignKeyName: "order_policy_applications_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "orders";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "order_policy_applications_policy_id_fkey";
            columns: ["policy_id"];
            isOneToOne: false;
            referencedRelation: "policies";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "order_policy_applications_showroom_id_fkey";
            columns: ["showroom_id"];
            isOneToOne: false;
            referencedRelation: "showrooms";
            referencedColumns: ["id"];
          },
        ];
      };
      orders: {
        Row: {
          backorder_until: string | null;
          balance_due: number | null;
          buyer_contact_id: string;
          cancel_reason: string | null;
          channel: string | null;
          cod_approved_at: string | null;
          cod_approved_by: string | null;
          code: string;
          completed_at: string | null;
          created_at: string;
          created_by: string | null;
          deleted_at: string | null;
          delivery_fee: number;
          deposit_min: number | null;
          discount: number;
          gift_message: string | null;
          hold_until: string | null;
          id: string;
          installation_fee: number;
          is_gift: boolean;
          keep_surprise: boolean;
          lead_id: string | null;
          note: string | null;
          paid_amount: number;
          quote_id: string | null;
          recipient_contact_id: string | null;
          seller_id: string | null;
          ship_district: string | null;
          ship_province: string;
          ship_receiver: string | null;
          ship_street: string | null;
          ship_ward: string | null;
          showroom_id: string;
          status: string;
          stock_issued_at: string | null;
          subtotal: number;
          total: number;
          updated_at: string;
          warehouse_id: string | null;
          order_deposit_min: number | null;
        };
        Insert: {
          backorder_until?: string | null;
          balance_due?: never;
          buyer_contact_id: string;
          cancel_reason?: string | null;
          channel?: string | null;
          cod_approved_at?: string | null;
          cod_approved_by?: string | null;
          code: string;
          completed_at?: string | null;
          created_at?: string;
          created_by?: string | null;
          deleted_at?: string | null;
          delivery_fee?: number;
          deposit_min?: number | null;
          discount?: number;
          gift_message?: string | null;
          hold_until?: string | null;
          id?: string;
          installation_fee?: number;
          is_gift?: boolean;
          keep_surprise?: boolean;
          lead_id?: string | null;
          note?: string | null;
          paid_amount?: number;
          quote_id?: string | null;
          recipient_contact_id?: string | null;
          seller_id?: string | null;
          ship_district?: string | null;
          ship_province: string;
          ship_receiver?: string | null;
          ship_street?: string | null;
          ship_ward?: string | null;
          showroom_id: string;
          status?: string;
          stock_issued_at?: string | null;
          subtotal: number;
          total: number;
          updated_at?: string;
          warehouse_id?: string | null;
        };
        Update: {
          backorder_until?: string | null;
          balance_due?: never;
          buyer_contact_id?: string;
          cancel_reason?: string | null;
          channel?: string | null;
          cod_approved_at?: string | null;
          cod_approved_by?: string | null;
          code?: string;
          completed_at?: string | null;
          created_at?: string;
          created_by?: string | null;
          deleted_at?: string | null;
          delivery_fee?: number;
          deposit_min?: number | null;
          discount?: number;
          gift_message?: string | null;
          hold_until?: string | null;
          id?: string;
          installation_fee?: number;
          is_gift?: boolean;
          keep_surprise?: boolean;
          lead_id?: string | null;
          note?: string | null;
          paid_amount?: number;
          quote_id?: string | null;
          recipient_contact_id?: string | null;
          seller_id?: string | null;
          ship_district?: string | null;
          ship_province?: string;
          ship_receiver?: string | null;
          ship_street?: string | null;
          ship_ward?: string | null;
          showroom_id?: string;
          status?: string;
          stock_issued_at?: string | null;
          subtotal?: number;
          total?: number;
          updated_at?: string;
          warehouse_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "orders_buyer_contact_id_fkey";
            columns: ["buyer_contact_id"];
            isOneToOne: false;
            referencedRelation: "contacts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "orders_buyer_contact_id_fkey";
            columns: ["buyer_contact_id"];
            isOneToOne: false;
            referencedRelation: "customer_list";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "orders_lead_id_fkey";
            columns: ["lead_id"];
            isOneToOne: false;
            referencedRelation: "leads";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "orders_quote_fk";
            columns: ["quote_id"];
            isOneToOne: false;
            referencedRelation: "quotes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "orders_recipient_contact_id_fkey";
            columns: ["recipient_contact_id"];
            isOneToOne: false;
            referencedRelation: "contacts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "orders_recipient_contact_id_fkey";
            columns: ["recipient_contact_id"];
            isOneToOne: false;
            referencedRelation: "customer_list";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "orders_seller_id_fkey";
            columns: ["seller_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "orders_showroom_id_fkey";
            columns: ["showroom_id"];
            isOneToOne: false;
            referencedRelation: "showrooms";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "orders_warehouse_id_fkey";
            columns: ["warehouse_id"];
            isOneToOne: false;
            referencedRelation: "warehouses";
            referencedColumns: ["id"];
          },
        ];
      };
      payments: {
        Row: {
          amount: number;
          confirmed_at: string | null;
          confirmed_by: string | null;
          created_at: string;
          decision_note: string | null;
          id: string;
          method: string;
          order_id: string;
          proof_path: string | null;
          recorded_by: string | null;
          reference: string | null;
          showroom_id: string;
          status: string;
          type: string;
          updated_at: string;
        };
        Insert: {
          amount: number;
          confirmed_at?: string | null;
          confirmed_by?: string | null;
          created_at?: string;
          decision_note?: string | null;
          id?: string;
          method: string;
          order_id: string;
          proof_path?: string | null;
          recorded_by?: string | null;
          reference?: string | null;
          showroom_id: string;
          status?: string;
          type: string;
          updated_at?: string;
        };
        Update: {
          amount?: number;
          confirmed_at?: string | null;
          confirmed_by?: string | null;
          created_at?: string;
          decision_note?: string | null;
          id?: string;
          method?: string;
          order_id?: string;
          proof_path?: string | null;
          recorded_by?: string | null;
          reference?: string | null;
          showroom_id?: string;
          status?: string;
          type?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "payments_confirmed_by_fkey";
            columns: ["confirmed_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "payments_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "orders";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "payments_recorded_by_fkey";
            columns: ["recorded_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "payments_showroom_id_fkey";
            columns: ["showroom_id"];
            isOneToOne: false;
            referencedRelation: "showrooms";
            referencedColumns: ["id"];
          },
        ];
      };
      permissions: {
        Row: {
          description: string;
          grantable: boolean;
          group: string;
          key: string;
          sensitive: boolean;
        };
        Insert: {
          description: string;
          grantable?: boolean;
          group: string;
          key: string;
          sensitive?: boolean;
        };
        Update: {
          description?: string;
          grantable?: boolean;
          group?: string;
          key?: string;
          sensitive?: boolean;
        };
        Relationships: [];
      };
      policies: {
        Row: {
          channels: string[] | null;
          created_at: string;
          created_by: string | null;
          id: string;
          is_current: boolean;
          name: string;
          policy_key: string;
          priority: number;
          rules: NonNullable<Json>;
          showroom_id: string;
          stackable: boolean;
          status: string;
          type: string;
          valid_from: string;
          valid_to: string | null;
          version: number;
        };
        Insert: {
          channels?: string[] | null;
          created_at?: string;
          created_by?: string | null;
          id?: string;
          is_current?: boolean;
          name: string;
          policy_key?: string;
          priority?: number;
          rules?: NonNullable<Json>;
          showroom_id: string;
          stackable?: boolean;
          status?: string;
          type: string;
          valid_from: string;
          valid_to?: string | null;
          version?: number;
        };
        Update: {
          channels?: string[] | null;
          created_at?: string;
          created_by?: string | null;
          id?: string;
          is_current?: boolean;
          name?: string;
          policy_key?: string;
          priority?: number;
          rules?: NonNullable<Json>;
          showroom_id?: string;
          stackable?: boolean;
          status?: string;
          type?: string;
          valid_from?: string;
          valid_to?: string | null;
          version?: number;
        };
        Relationships: [
          {
            foreignKeyName: "policies_showroom_id_fkey";
            columns: ["showroom_id"];
            isOneToOne: false;
            referencedRelation: "showrooms";
            referencedColumns: ["id"];
          },
        ];
      };
      price_list_items: {
        Row: {
          created_at: string;
          created_by: string | null;
          id: string;
          price: number;
          price_list_id: string;
          showroom_id: string;
          valid_from: string;
          variant_id: string;
        };
        Insert: {
          created_at?: string;
          created_by?: string | null;
          id?: string;
          price: number;
          price_list_id: string;
          showroom_id: string;
          valid_from?: string;
          variant_id: string;
        };
        Update: {
          created_at?: string;
          created_by?: string | null;
          id?: string;
          price?: number;
          price_list_id?: string;
          showroom_id?: string;
          valid_from?: string;
          variant_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "price_list_items_price_list_id_fkey";
            columns: ["price_list_id"];
            isOneToOne: false;
            referencedRelation: "price_lists";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "price_list_items_showroom_id_fkey";
            columns: ["showroom_id"];
            isOneToOne: false;
            referencedRelation: "showrooms";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "price_list_items_variant_id_fkey";
            columns: ["variant_id"];
            isOneToOne: false;
            referencedRelation: "product_variants";
            referencedColumns: ["id"];
          },
        ];
      };
      price_lists: {
        Row: {
          channel: string | null;
          created_at: string;
          created_by: string | null;
          id: string;
          is_default: boolean;
          name: string;
          showroom_id: string;
          updated_at: string;
          valid_from: string | null;
          valid_to: string | null;
        };
        Insert: {
          channel?: string | null;
          created_at?: string;
          created_by?: string | null;
          id?: string;
          is_default?: boolean;
          name: string;
          showroom_id: string;
          updated_at?: string;
          valid_from?: string | null;
          valid_to?: string | null;
        };
        Update: {
          channel?: string | null;
          created_at?: string;
          created_by?: string | null;
          id?: string;
          is_default?: boolean;
          name?: string;
          showroom_id?: string;
          updated_at?: string;
          valid_from?: string | null;
          valid_to?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "price_lists_showroom_id_fkey";
            columns: ["showroom_id"];
            isOneToOne: false;
            referencedRelation: "showrooms";
            referencedColumns: ["id"];
          },
        ];
      };
      product_categories: {
        Row: {
          created_at: string;
          created_by: string | null;
          id: string;
          name: string;
          parent_id: string | null;
          showroom_id: string;
          sort: number;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          created_by?: string | null;
          id?: string;
          name: string;
          parent_id?: string | null;
          showroom_id: string;
          sort?: number;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          created_by?: string | null;
          id?: string;
          name?: string;
          parent_id?: string | null;
          showroom_id?: string;
          sort?: number;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "product_categories_parent_id_fkey";
            columns: ["parent_id"];
            isOneToOne: false;
            referencedRelation: "product_categories";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "product_categories_showroom_id_fkey";
            columns: ["showroom_id"];
            isOneToOne: false;
            referencedRelation: "showrooms";
            referencedColumns: ["id"];
          },
        ];
      };
      product_variants: {
        Row: {
          barcode: string | null;
          created_at: string;
          created_by: string | null;
          id: string;
          is_active: boolean;
          name: string | null;
          product_id: string;
          showroom_id: string;
          sku: string;
          updated_at: string;
        };
        Insert: {
          barcode?: string | null;
          created_at?: string;
          created_by?: string | null;
          id?: string;
          is_active?: boolean;
          name?: string | null;
          product_id: string;
          showroom_id: string;
          sku: string;
          updated_at?: string;
        };
        Update: {
          barcode?: string | null;
          created_at?: string;
          created_by?: string | null;
          id?: string;
          is_active?: boolean;
          name?: string | null;
          product_id?: string;
          showroom_id?: string;
          sku?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "product_variants_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "product_variants_showroom_id_fkey";
            columns: ["showroom_id"];
            isOneToOne: false;
            referencedRelation: "showrooms";
            referencedColumns: ["id"];
          },
        ];
      };
      products: {
        Row: {
          brand: string | null;
          category_id: string | null;
          compare_price: number | null;
          created_at: string;
          created_by: string | null;
          deleted_at: string | null;
          delivery_class: string;
          description: string | null;
          gallery: string[];
          gift_text: string | null;
          id: string;
          image_url: string | null;
          installation_crew_size: number | null;
          is_gift_only: boolean;
          is_sellable: boolean;
          landing_badge: string | null;
          landing_detail: string | null;
          landing_sort: number | null;
          name: string;
          requires_installation: boolean;
          short_desc: string | null;
          show_on_landing: boolean;
          showroom_id: string;
          status: string;
          track_serial: boolean;
          updated_at: string;
          warranty_months: number | null;
        };
        Insert: {
          brand?: string | null;
          category_id?: string | null;
          compare_price?: number | null;
          created_at?: string;
          created_by?: string | null;
          deleted_at?: string | null;
          delivery_class?: string;
          description?: string | null;
          gallery?: string[];
          gift_text?: string | null;
          id?: string;
          image_url?: string | null;
          installation_crew_size?: number | null;
          is_gift_only?: boolean;
          is_sellable?: boolean;
          landing_badge?: string | null;
          landing_detail?: string | null;
          landing_sort?: number | null;
          name: string;
          requires_installation?: boolean;
          short_desc?: string | null;
          show_on_landing?: boolean;
          showroom_id: string;
          status?: string;
          track_serial?: boolean;
          updated_at?: string;
          warranty_months?: number | null;
        };
        Update: {
          brand?: string | null;
          category_id?: string | null;
          compare_price?: number | null;
          created_at?: string;
          created_by?: string | null;
          deleted_at?: string | null;
          delivery_class?: string;
          description?: string | null;
          gallery?: string[];
          gift_text?: string | null;
          id?: string;
          image_url?: string | null;
          installation_crew_size?: number | null;
          is_gift_only?: boolean;
          is_sellable?: boolean;
          landing_badge?: string | null;
          landing_detail?: string | null;
          landing_sort?: number | null;
          name?: string;
          requires_installation?: boolean;
          short_desc?: string | null;
          show_on_landing?: boolean;
          showroom_id?: string;
          status?: string;
          track_serial?: boolean;
          updated_at?: string;
          warranty_months?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: "products_category_id_fkey";
            columns: ["category_id"];
            isOneToOne: false;
            referencedRelation: "product_categories";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "products_showroom_id_fkey";
            columns: ["showroom_id"];
            isOneToOne: false;
            referencedRelation: "showrooms";
            referencedColumns: ["id"];
          },
        ];
      };
      profiles: {
        Row: {
          call_extension: string | null;
          created_at: string;
          created_by: string | null;
          full_name: string;
          id: string;
          is_active: boolean;
          role_id: string;
          showroom_id: string;
          updated_at: string;
        };
        Insert: {
          call_extension?: string | null;
          created_at?: string;
          created_by?: string | null;
          full_name: string;
          id: string;
          is_active?: boolean;
          role_id: string;
          showroom_id: string;
          updated_at?: string;
        };
        Update: {
          call_extension?: string | null;
          created_at?: string;
          created_by?: string | null;
          full_name?: string;
          id?: string;
          is_active?: boolean;
          role_id?: string;
          showroom_id?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "profiles_role_id_fkey";
            columns: ["role_id"];
            isOneToOne: false;
            referencedRelation: "roles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "profiles_showroom_id_fkey";
            columns: ["showroom_id"];
            isOneToOne: false;
            referencedRelation: "showrooms";
            referencedColumns: ["id"];
          },
        ];
      };
      quote_counters: {
        Row: {
          last_no: number;
          period: string;
          showroom_id: string;
        };
        Insert: {
          last_no?: number;
          period: string;
          showroom_id: string;
        };
        Update: {
          last_no?: number;
          period?: string;
          showroom_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "quote_counters_showroom_id_fkey";
            columns: ["showroom_id"];
            isOneToOne: false;
            referencedRelation: "showrooms";
            referencedColumns: ["id"];
          },
        ];
      };
      quote_items: {
        Row: {
          combo_id: string | null;
          discount: number;
          id: string;
          is_gift: boolean;
          line_total: number;
          name: string;
          qty: number;
          quote_id: string;
          showroom_id: string;
          unit_price: number;
          variant_id: string;
        };
        Insert: {
          combo_id?: string | null;
          discount?: number;
          id?: string;
          is_gift?: boolean;
          line_total: number;
          name: string;
          qty: number;
          quote_id: string;
          showroom_id: string;
          unit_price: number;
          variant_id: string;
        };
        Update: {
          combo_id?: string | null;
          discount?: number;
          id?: string;
          is_gift?: boolean;
          line_total?: number;
          name?: string;
          qty?: number;
          quote_id?: string;
          showroom_id?: string;
          unit_price?: number;
          variant_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "quote_items_combo_id_fkey";
            columns: ["combo_id"];
            isOneToOne: false;
            referencedRelation: "combos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "quote_items_quote_id_fkey";
            columns: ["quote_id"];
            isOneToOne: false;
            referencedRelation: "quotes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "quote_items_showroom_id_fkey";
            columns: ["showroom_id"];
            isOneToOne: false;
            referencedRelation: "showrooms";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "quote_items_variant_id_fkey";
            columns: ["variant_id"];
            isOneToOne: false;
            referencedRelation: "product_variants";
            referencedColumns: ["id"];
          },
        ];
      };
      quotes: {
        Row: {
          accepted_at: string | null;
          address_id: string | null;
          buyer_contact_id: string;
          code: string;
          created_at: string;
          created_by: string | null;
          deposit_min: number;
          discount: number;
          fees: number;
          gift_message: string | null;
          id: string;
          input: NonNullable<Json>;
          lead_id: string;
          note: string | null;
          order_id: string | null;
          pricing: NonNullable<Json>;
          recipient_contact_id: string | null;
          seller_id: string | null;
          sent_at: string | null;
          ship_province: string | null;
          showroom_id: string;
          status: string;
          subtotal: number;
          token: string;
          total: number;
          updated_at: string;
          valid_until: string;
          viewed_at: string | null;
        };
        Insert: {
          accepted_at?: string | null;
          address_id?: string | null;
          buyer_contact_id: string;
          code: string;
          created_at?: string;
          created_by?: string | null;
          deposit_min: number;
          discount: number;
          fees: number;
          gift_message?: string | null;
          id?: string;
          input: NonNullable<Json>;
          lead_id: string;
          note?: string | null;
          order_id?: string | null;
          pricing: NonNullable<Json>;
          recipient_contact_id?: string | null;
          seller_id?: string | null;
          sent_at?: string | null;
          ship_province?: string | null;
          showroom_id: string;
          status?: string;
          subtotal: number;
          token?: string;
          total: number;
          updated_at?: string;
          valid_until: string;
          viewed_at?: string | null;
        };
        Update: {
          accepted_at?: string | null;
          address_id?: string | null;
          buyer_contact_id?: string;
          code?: string;
          created_at?: string;
          created_by?: string | null;
          deposit_min?: number;
          discount?: number;
          fees?: number;
          gift_message?: string | null;
          id?: string;
          input?: NonNullable<Json>;
          lead_id?: string;
          note?: string | null;
          order_id?: string | null;
          pricing?: NonNullable<Json>;
          recipient_contact_id?: string | null;
          seller_id?: string | null;
          sent_at?: string | null;
          ship_province?: string | null;
          showroom_id?: string;
          status?: string;
          subtotal?: number;
          token?: string;
          total?: number;
          updated_at?: string;
          valid_until?: string;
          viewed_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "quotes_address_id_fkey";
            columns: ["address_id"];
            isOneToOne: false;
            referencedRelation: "contact_addresses";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "quotes_buyer_contact_id_fkey";
            columns: ["buyer_contact_id"];
            isOneToOne: false;
            referencedRelation: "contacts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "quotes_buyer_contact_id_fkey";
            columns: ["buyer_contact_id"];
            isOneToOne: false;
            referencedRelation: "customer_list";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "quotes_lead_id_fkey";
            columns: ["lead_id"];
            isOneToOne: false;
            referencedRelation: "leads";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "quotes_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "orders";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "quotes_recipient_contact_id_fkey";
            columns: ["recipient_contact_id"];
            isOneToOne: false;
            referencedRelation: "contacts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "quotes_recipient_contact_id_fkey";
            columns: ["recipient_contact_id"];
            isOneToOne: false;
            referencedRelation: "customer_list";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "quotes_seller_id_fkey";
            columns: ["seller_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "quotes_showroom_id_fkey";
            columns: ["showroom_id"];
            isOneToOne: false;
            referencedRelation: "showrooms";
            referencedColumns: ["id"];
          },
        ];
      };
      role_permissions: {
        Row: {
          created_at: string;
          created_by: string | null;
          permission_key: string;
          role_id: string;
        };
        Insert: {
          created_at?: string;
          created_by?: string | null;
          permission_key: string;
          role_id: string;
        };
        Update: {
          created_at?: string;
          created_by?: string | null;
          permission_key?: string;
          role_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "role_permissions_permission_key_fkey";
            columns: ["permission_key"];
            isOneToOne: false;
            referencedRelation: "permissions";
            referencedColumns: ["key"];
          },
          {
            foreignKeyName: "role_permissions_role_id_fkey";
            columns: ["role_id"];
            isOneToOne: false;
            referencedRelation: "roles";
            referencedColumns: ["id"];
          },
        ];
      };
      roles: {
        Row: {
          created_at: string;
          created_by: string | null;
          id: string;
          is_owner: boolean;
          is_system: boolean;
          key: string;
          name: string;
          showroom_id: string;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          created_by?: string | null;
          id?: string;
          is_owner?: boolean;
          is_system?: boolean;
          key: string;
          name: string;
          showroom_id: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          created_by?: string | null;
          id?: string;
          is_owner?: boolean;
          is_system?: boolean;
          key?: string;
          name?: string;
          showroom_id?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "roles_showroom_id_fkey";
            columns: ["showroom_id"];
            isOneToOne: false;
            referencedRelation: "showrooms";
            referencedColumns: ["id"];
          },
        ];
      };
      sales_credits: {
        Row: {
          amount: number;
          created_at: string;
          created_by: string | null;
          credited_at: string;
          id: string;
          kind: string;
          month: string;
          order_id: string;
          reason: string | null;
          seller_id: string | null;
          showroom_id: string;
          updated_at: string;
        };
        Insert: {
          amount: number;
          created_at?: string;
          created_by?: string | null;
          credited_at?: string;
          id?: string;
          kind: string;
          month: string;
          order_id: string;
          reason?: string | null;
          seller_id?: string | null;
          showroom_id: string;
          updated_at?: string;
        };
        Update: {
          amount?: number;
          created_at?: string;
          created_by?: string | null;
          credited_at?: string;
          id?: string;
          kind?: string;
          month?: string;
          order_id?: string;
          reason?: string | null;
          seller_id?: string | null;
          showroom_id?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "sales_credits_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "orders";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "sales_credits_seller_id_fkey";
            columns: ["seller_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "sales_credits_showroom_id_fkey";
            columns: ["showroom_id"];
            isOneToOne: false;
            referencedRelation: "showrooms";
            referencedColumns: ["id"];
          },
        ];
      };
      sales_settings: {
        Row: {
          bank_info: string | null;
          deposit_min_amount: number;
          deposit_min_pct: number;
          dormant_days: number;
          hold_days: number;
          post_delivery_call_days: number;
          quote_valid_days: number;
          showroom_id: string;
          updated_at: string;
          updated_by: string | null;
        };
        Insert: {
          bank_info?: string | null;
          deposit_min_amount?: number;
          deposit_min_pct?: number;
          dormant_days?: number;
          hold_days?: number;
          post_delivery_call_days?: number;
          quote_valid_days?: number;
          showroom_id: string;
          updated_at?: string;
          updated_by?: string | null;
        };
        Update: {
          bank_info?: string | null;
          deposit_min_amount?: number;
          deposit_min_pct?: number;
          dormant_days?: number;
          hold_days?: number;
          post_delivery_call_days?: number;
          quote_valid_days?: number;
          showroom_id?: string;
          updated_at?: string;
          updated_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "sales_settings_showroom_id_fkey";
            columns: ["showroom_id"];
            isOneToOne: true;
            referencedRelation: "showrooms";
            referencedColumns: ["id"];
          },
        ];
      };
      serial_units: {
        Row: {
          created_at: string;
          id: string;
          order_item_id: string | null;
          serial: string;
          showroom_id: string;
          status: string;
          updated_at: string;
          variant_id: string;
          warehouse_id: string | null;
        };
        Insert: {
          created_at?: string;
          id?: string;
          order_item_id?: string | null;
          serial: string;
          showroom_id: string;
          status?: string;
          updated_at?: string;
          variant_id: string;
          warehouse_id?: string | null;
        };
        Update: {
          created_at?: string;
          id?: string;
          order_item_id?: string | null;
          serial?: string;
          showroom_id?: string;
          status?: string;
          updated_at?: string;
          variant_id?: string;
          warehouse_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "serial_units_order_item_id_fkey";
            columns: ["order_item_id"];
            isOneToOne: false;
            referencedRelation: "order_items";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "serial_units_showroom_id_fkey";
            columns: ["showroom_id"];
            isOneToOne: false;
            referencedRelation: "showrooms";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "serial_units_variant_id_fkey";
            columns: ["variant_id"];
            isOneToOne: false;
            referencedRelation: "product_variants";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "serial_units_warehouse_id_fkey";
            columns: ["warehouse_id"];
            isOneToOne: false;
            referencedRelation: "warehouses";
            referencedColumns: ["id"];
          },
        ];
      };
      shift_members: {
        Row: {
          created_at: string;
          created_by: string | null;
          shift_id: string;
          showroom_id: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          created_by?: string | null;
          shift_id: string;
          showroom_id: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          created_by?: string | null;
          shift_id?: string;
          showroom_id?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "shift_members_shift_id_fkey";
            columns: ["shift_id"];
            isOneToOne: false;
            referencedRelation: "shifts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "shift_members_showroom_id_fkey";
            columns: ["showroom_id"];
            isOneToOne: false;
            referencedRelation: "showrooms";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "shift_members_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      shifts: {
        Row: {
          created_at: string;
          created_by: string | null;
          days: number[];
          end_time: string;
          id: string;
          is_active: boolean;
          name: string;
          showroom_id: string;
          sort: number;
          start_time: string;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          created_by?: string | null;
          days: number[];
          end_time: string;
          id?: string;
          is_active?: boolean;
          name: string;
          showroom_id: string;
          sort?: number;
          start_time: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          created_by?: string | null;
          days?: number[];
          end_time?: string;
          id?: string;
          is_active?: boolean;
          name?: string;
          showroom_id?: string;
          sort?: number;
          start_time?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "shifts_showroom_id_fkey";
            columns: ["showroom_id"];
            isOneToOne: false;
            referencedRelation: "showrooms";
            referencedColumns: ["id"];
          },
        ];
      };
      showrooms: {
        Row: {
          call_mode: string;
          code: string;
          created_at: string;
          id: string;
          name: string;
          organization_id: string | null;
          timezone: string;
          updated_at: string;
        };
        Insert: {
          call_mode?: string;
          code: string;
          created_at?: string;
          id?: string;
          name: string;
          organization_id?: string | null;
          timezone?: string;
          updated_at?: string;
        };
        Update: {
          call_mode?: string;
          code?: string;
          created_at?: string;
          id?: string;
          name?: string;
          organization_id?: string | null;
          timezone?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      stock_document_lines: {
        Row: {
          counted: number | null;
          document_id: string;
          expected: number | null;
          id: string;
          qty: number | null;
          serials: string[];
          showroom_id: string;
          variant_id: string;
        };
        Insert: {
          counted?: number | null;
          document_id: string;
          expected?: number | null;
          id?: string;
          qty?: number | null;
          serials?: string[];
          showroom_id: string;
          variant_id: string;
        };
        Update: {
          counted?: number | null;
          document_id?: string;
          expected?: number | null;
          id?: string;
          qty?: number | null;
          serials?: string[];
          showroom_id?: string;
          variant_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "stock_document_lines_document_id_fkey";
            columns: ["document_id"];
            isOneToOne: false;
            referencedRelation: "stock_documents";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "stock_document_lines_showroom_id_fkey";
            columns: ["showroom_id"];
            isOneToOne: false;
            referencedRelation: "showrooms";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "stock_document_lines_variant_id_fkey";
            columns: ["variant_id"];
            isOneToOne: false;
            referencedRelation: "product_variants";
            referencedColumns: ["id"];
          },
        ];
      };
      stock_documents: {
        Row: {
          code: string;
          created_at: string;
          created_by: string | null;
          id: string;
          kind: string;
          order_id: string | null;
          posted_at: string | null;
          posted_by: string | null;
          reason: string | null;
          showroom_id: string;
          status: string;
          to_warehouse_id: string | null;
          updated_at: string;
          warehouse_id: string;
        };
        Insert: {
          code: string;
          created_at?: string;
          created_by?: string | null;
          id?: string;
          kind: string;
          order_id?: string | null;
          posted_at?: string | null;
          posted_by?: string | null;
          reason?: string | null;
          showroom_id: string;
          status?: string;
          to_warehouse_id?: string | null;
          updated_at?: string;
          warehouse_id: string;
        };
        Update: {
          code?: string;
          created_at?: string;
          created_by?: string | null;
          id?: string;
          kind?: string;
          order_id?: string | null;
          posted_at?: string | null;
          posted_by?: string | null;
          reason?: string | null;
          showroom_id?: string;
          status?: string;
          to_warehouse_id?: string | null;
          updated_at?: string;
          warehouse_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "stock_documents_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "orders";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "stock_documents_showroom_id_fkey";
            columns: ["showroom_id"];
            isOneToOne: false;
            referencedRelation: "showrooms";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "stock_documents_to_warehouse_id_fkey";
            columns: ["to_warehouse_id"];
            isOneToOne: false;
            referencedRelation: "warehouses";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "stock_documents_warehouse_id_fkey";
            columns: ["warehouse_id"];
            isOneToOne: false;
            referencedRelation: "warehouses";
            referencedColumns: ["id"];
          },
        ];
      };
      stock_levels: {
        Row: {
          available: number | null;
          low_threshold: number | null;
          on_hand: number;
          reserved: number;
          showroom_id: string;
          updated_at: string;
          variant_id: string;
          warehouse_id: string;
        };
        Insert: {
          available?: never;
          low_threshold?: number | null;
          on_hand?: number;
          reserved?: number;
          showroom_id: string;
          updated_at?: string;
          variant_id: string;
          warehouse_id: string;
        };
        Update: {
          available?: never;
          low_threshold?: number | null;
          on_hand?: number;
          reserved?: number;
          showroom_id?: string;
          updated_at?: string;
          variant_id?: string;
          warehouse_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "stock_levels_showroom_id_fkey";
            columns: ["showroom_id"];
            isOneToOne: false;
            referencedRelation: "showrooms";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "stock_levels_variant_id_fkey";
            columns: ["variant_id"];
            isOneToOne: false;
            referencedRelation: "product_variants";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "stock_levels_warehouse_id_fkey";
            columns: ["warehouse_id"];
            isOneToOne: false;
            referencedRelation: "warehouses";
            referencedColumns: ["id"];
          },
        ];
      };
      stock_movements: {
        Row: {
          actor_id: string | null;
          at: string;
          document_id: string | null;
          id: number;
          order_id: string | null;
          qty: number;
          reason: string | null;
          showroom_id: string;
          type: string;
          variant_id: string;
          warehouse_id: string;
        };
        Insert: {
          actor_id?: string | null;
          at?: string;
          document_id?: string | null;
          id?: never;
          order_id?: string | null;
          qty: number;
          reason?: string | null;
          showroom_id: string;
          type: string;
          variant_id: string;
          warehouse_id: string;
        };
        Update: {
          actor_id?: string | null;
          at?: string;
          document_id?: string | null;
          id?: never;
          order_id?: string | null;
          qty?: number;
          reason?: string | null;
          showroom_id?: string;
          type?: string;
          variant_id?: string;
          warehouse_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "stock_movements_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "orders";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "stock_movements_showroom_id_fkey";
            columns: ["showroom_id"];
            isOneToOne: false;
            referencedRelation: "showrooms";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "stock_movements_variant_id_fkey";
            columns: ["variant_id"];
            isOneToOne: false;
            referencedRelation: "product_variants";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "stock_movements_warehouse_id_fkey";
            columns: ["warehouse_id"];
            isOneToOne: false;
            referencedRelation: "warehouses";
            referencedColumns: ["id"];
          },
        ];
      };
      stock_reservations: {
        Row: {
          created_at: string;
          expires_at: string | null;
          id: string;
          order_id: string;
          order_item_id: string;
          qty: number;
          release_reason: string | null;
          released_at: string | null;
          showroom_id: string;
          variant_id: string;
          warehouse_id: string;
        };
        Insert: {
          created_at?: string;
          expires_at?: string | null;
          id?: string;
          order_id: string;
          order_item_id: string;
          qty: number;
          release_reason?: string | null;
          released_at?: string | null;
          showroom_id: string;
          variant_id: string;
          warehouse_id: string;
        };
        Update: {
          created_at?: string;
          expires_at?: string | null;
          id?: string;
          order_id?: string;
          order_item_id?: string;
          qty?: number;
          release_reason?: string | null;
          released_at?: string | null;
          showroom_id?: string;
          variant_id?: string;
          warehouse_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "stock_reservations_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "orders";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "stock_reservations_order_item_id_fkey";
            columns: ["order_item_id"];
            isOneToOne: false;
            referencedRelation: "order_items";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "stock_reservations_showroom_id_fkey";
            columns: ["showroom_id"];
            isOneToOne: false;
            referencedRelation: "showrooms";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "stock_reservations_variant_id_fkey";
            columns: ["variant_id"];
            isOneToOne: false;
            referencedRelation: "product_variants";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "stock_reservations_warehouse_id_fkey";
            columns: ["warehouse_id"];
            isOneToOne: false;
            referencedRelation: "warehouses";
            referencedColumns: ["id"];
          },
        ];
      };
      tags: {
        Row: {
          color: string;
          created_at: string;
          created_by: string | null;
          deleted_at: string | null;
          id: string;
          label: string;
          showroom_id: string;
          sort: number;
          updated_at: string;
        };
        Insert: {
          color?: string;
          created_at?: string;
          created_by?: string | null;
          deleted_at?: string | null;
          id?: string;
          label: string;
          showroom_id: string;
          sort?: number;
          updated_at?: string;
        };
        Update: {
          color?: string;
          created_at?: string;
          created_by?: string | null;
          deleted_at?: string | null;
          id?: string;
          label?: string;
          showroom_id?: string;
          sort?: number;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "tags_showroom_id_fkey";
            columns: ["showroom_id"];
            isOneToOne: false;
            referencedRelation: "showrooms";
            referencedColumns: ["id"];
          },
        ];
      };
      targets: {
        Row: {
          created_at: string;
          created_by: string | null;
          id: string;
          metric_key: string;
          period: string;
          period_start: string;
          set_at: string;
          set_by: string | null;
          showroom_id: string;
          target_value: number;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          created_by?: string | null;
          id?: string;
          metric_key: string;
          period: string;
          period_start: string;
          set_at?: string;
          set_by?: string | null;
          showroom_id: string;
          target_value: number;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          created_by?: string | null;
          id?: string;
          metric_key?: string;
          period?: string;
          period_start?: string;
          set_at?: string;
          set_by?: string | null;
          showroom_id?: string;
          target_value?: number;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "targets_showroom_id_fkey";
            columns: ["showroom_id"];
            isOneToOne: false;
            referencedRelation: "showrooms";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "targets_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      task_rules: {
        Row: {
          assignee: string;
          conditions: NonNullable<Json>;
          created_at: string;
          created_by: string | null;
          due_offset: string;
          id: string;
          is_active: boolean;
          name: string;
          priority: number;
          rule_key: string;
          showroom_id: string;
          task_type: string;
          title_template: string;
          trigger: NonNullable<Json>;
          updated_at: string;
        };
        Insert: {
          assignee?: string;
          conditions?: NonNullable<Json>;
          created_at?: string;
          created_by?: string | null;
          due_offset?: string;
          id?: string;
          is_active?: boolean;
          name: string;
          priority?: number;
          rule_key: string;
          showroom_id: string;
          task_type: string;
          title_template: string;
          trigger: NonNullable<Json>;
          updated_at?: string;
        };
        Update: {
          assignee?: string;
          conditions?: NonNullable<Json>;
          created_at?: string;
          created_by?: string | null;
          due_offset?: string;
          id?: string;
          is_active?: boolean;
          name?: string;
          priority?: number;
          rule_key?: string;
          showroom_id?: string;
          task_type?: string;
          title_template?: string;
          trigger?: NonNullable<Json>;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "task_rules_showroom_id_fkey";
            columns: ["showroom_id"];
            isOneToOne: false;
            referencedRelation: "showrooms";
            referencedColumns: ["id"];
          },
        ];
      };
      tasks: {
        Row: {
          assigned_to: string | null;
          contact_id: string | null;
          created_at: string;
          created_by: string | null;
          done_at: string | null;
          due_at: string;
          id: string;
          lead_id: string | null;
          order_id: string | null;
          outcome: string | null;
          priority: number;
          rule_key: string | null;
          showroom_id: string;
          source: string;
          status: string;
          title: string;
          type: string;
          updated_at: string;
        };
        Insert: {
          assigned_to?: string | null;
          contact_id?: string | null;
          created_at?: string;
          created_by?: string | null;
          done_at?: string | null;
          due_at: string;
          id?: string;
          lead_id?: string | null;
          order_id?: string | null;
          outcome?: string | null;
          priority?: number;
          rule_key?: string | null;
          showroom_id: string;
          source?: string;
          status?: string;
          title: string;
          type: string;
          updated_at?: string;
        };
        Update: {
          assigned_to?: string | null;
          contact_id?: string | null;
          created_at?: string;
          created_by?: string | null;
          done_at?: string | null;
          due_at?: string;
          id?: string;
          lead_id?: string | null;
          order_id?: string | null;
          outcome?: string | null;
          priority?: number;
          rule_key?: string | null;
          showroom_id?: string;
          source?: string;
          status?: string;
          title?: string;
          type?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "tasks_assigned_to_fkey";
            columns: ["assigned_to"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "tasks_contact_id_fkey";
            columns: ["contact_id"];
            isOneToOne: false;
            referencedRelation: "contacts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "tasks_contact_id_fkey";
            columns: ["contact_id"];
            isOneToOne: false;
            referencedRelation: "customer_list";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "tasks_lead_id_fkey";
            columns: ["lead_id"];
            isOneToOne: false;
            referencedRelation: "leads";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "tasks_showroom_id_fkey";
            columns: ["showroom_id"];
            isOneToOne: false;
            referencedRelation: "showrooms";
            referencedColumns: ["id"];
          },
        ];
      };
      telegram_groups: {
        Row: {
          assigned_at: string | null;
          assigned_by: string | null;
          chat_id: number;
          created_at: string;
          created_by: string | null;
          id: string;
          purpose: string;
          showroom_id: string;
          status: string;
          title: string;
          updated_at: string;
        };
        Insert: {
          assigned_at?: string | null;
          assigned_by?: string | null;
          chat_id: number;
          created_at?: string;
          created_by?: string | null;
          id?: string;
          purpose?: string;
          showroom_id: string;
          status?: string;
          title?: string;
          updated_at?: string;
        };
        Update: {
          assigned_at?: string | null;
          assigned_by?: string | null;
          chat_id?: number;
          created_at?: string;
          created_by?: string | null;
          id?: string;
          purpose?: string;
          showroom_id?: string;
          status?: string;
          title?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "telegram_groups_assigned_by_fkey";
            columns: ["assigned_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "telegram_groups_showroom_id_fkey";
            columns: ["showroom_id"];
            isOneToOne: false;
            referencedRelation: "showrooms";
            referencedColumns: ["id"];
          },
        ];
      };
      telegram_link_codes: {
        Row: {
          code_hash: string;
          created_at: string;
          created_by: string | null;
          expires_at: string;
          id: string;
          showroom_id: string;
          updated_at: string;
          used_at: string | null;
          user_id: string;
        };
        Insert: {
          code_hash: string;
          created_at?: string;
          created_by?: string | null;
          expires_at: string;
          id?: string;
          showroom_id: string;
          updated_at?: string;
          used_at?: string | null;
          user_id: string;
        };
        Update: {
          code_hash?: string;
          created_at?: string;
          created_by?: string | null;
          expires_at?: string;
          id?: string;
          showroom_id?: string;
          updated_at?: string;
          used_at?: string | null;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "telegram_link_codes_showroom_id_fkey";
            columns: ["showroom_id"];
            isOneToOne: false;
            referencedRelation: "showrooms";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "telegram_link_codes_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      telegram_links: {
        Row: {
          chat_id: number;
          created_at: string;
          created_by: string | null;
          id: string;
          linked_at: string;
          revoked_at: string | null;
          showroom_id: string;
          telegram_user_id: number;
          updated_at: string;
          user_id: string;
          username: string | null;
        };
        Insert: {
          chat_id: number;
          created_at?: string;
          created_by?: string | null;
          id?: string;
          linked_at?: string;
          revoked_at?: string | null;
          showroom_id: string;
          telegram_user_id: number;
          updated_at?: string;
          user_id: string;
          username?: string | null;
        };
        Update: {
          chat_id?: number;
          created_at?: string;
          created_by?: string | null;
          id?: string;
          linked_at?: string;
          revoked_at?: string | null;
          showroom_id?: string;
          telegram_user_id?: number;
          updated_at?: string;
          user_id?: string;
          username?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "telegram_links_showroom_id_fkey";
            columns: ["showroom_id"];
            isOneToOne: false;
            referencedRelation: "showrooms";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "telegram_links_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      telegram_messages: {
        Row: {
          chat_id: number;
          created_at: string;
          created_by: string | null;
          event_type: string;
          id: string;
          lead_id: string | null;
          message_id: number;
          showroom_id: string;
          task_id: string | null;
          updated_at: string;
          user_id: string | null;
        };
        Insert: {
          chat_id: number;
          created_at?: string;
          created_by?: string | null;
          event_type: string;
          id?: string;
          lead_id?: string | null;
          message_id: number;
          showroom_id: string;
          task_id?: string | null;
          updated_at?: string;
          user_id?: string | null;
        };
        Update: {
          chat_id?: number;
          created_at?: string;
          created_by?: string | null;
          event_type?: string;
          id?: string;
          lead_id?: string | null;
          message_id?: number;
          showroom_id?: string;
          task_id?: string | null;
          updated_at?: string;
          user_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "telegram_messages_lead_id_fkey";
            columns: ["lead_id"];
            isOneToOne: false;
            referencedRelation: "leads";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "telegram_messages_showroom_id_fkey";
            columns: ["showroom_id"];
            isOneToOne: false;
            referencedRelation: "showrooms";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "telegram_messages_task_id_fkey";
            columns: ["task_id"];
            isOneToOne: false;
            referencedRelation: "tasks";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "telegram_messages_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      telegram_outbound_state: {
        Row: {
          created_at: string;
          last_approval_at: string;
          last_decision_at: string;
          last_event_id: number;
          last_integration_error_at: string;
          last_task_check: string;
          showroom_id: string;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          last_approval_at?: string;
          last_decision_at?: string;
          last_event_id?: number;
          last_integration_error_at?: string;
          last_task_check?: string;
          showroom_id: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          last_approval_at?: string;
          last_decision_at?: string;
          last_event_id?: number;
          last_integration_error_at?: string;
          last_task_check?: string;
          showroom_id?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "telegram_outbound_state_showroom_id_fkey";
            columns: ["showroom_id"];
            isOneToOne: true;
            referencedRelation: "showrooms";
            referencedColumns: ["id"];
          },
        ];
      };
      user_permission_overrides: {
        Row: {
          effect: string;
          permission_key: string;
          set_at: string;
          set_by: string | null;
          user_id: string;
        };
        Insert: {
          effect: string;
          permission_key: string;
          set_at?: string;
          set_by?: string | null;
          user_id: string;
        };
        Update: {
          effect?: string;
          permission_key?: string;
          set_at?: string;
          set_by?: string | null;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "user_permission_overrides_permission_key_fkey";
            columns: ["permission_key"];
            isOneToOne: false;
            referencedRelation: "permissions";
            referencedColumns: ["key"];
          },
          {
            foreignKeyName: "user_permission_overrides_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      view_as_sessions: {
        Row: {
          ended_at: string | null;
          expires_at: string;
          id: string;
          owner_id: string;
          showroom_id: string;
          started_at: string;
          target_id: string;
        };
        Insert: {
          ended_at?: string | null;
          expires_at?: string;
          id?: string;
          owner_id: string;
          showroom_id: string;
          started_at?: string;
          target_id: string;
        };
        Update: {
          ended_at?: string | null;
          expires_at?: string;
          id?: string;
          owner_id?: string;
          showroom_id?: string;
          started_at?: string;
          target_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "view_as_sessions_owner_id_fkey";
            columns: ["owner_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "view_as_sessions_showroom_id_fkey";
            columns: ["showroom_id"];
            isOneToOne: false;
            referencedRelation: "showrooms";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "view_as_sessions_target_id_fkey";
            columns: ["target_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      warehouses: {
        Row: {
          code: string;
          created_at: string;
          created_by: string | null;
          id: string;
          is_active: boolean;
          is_default: boolean;
          is_display: boolean;
          is_virtual: boolean;
          name: string;
          showroom_id: string;
          sort: number;
          updated_at: string;
        };
        Insert: {
          code: string;
          created_at?: string;
          created_by?: string | null;
          id?: string;
          is_active?: boolean;
          is_default?: boolean;
          is_display?: boolean;
          is_virtual?: boolean;
          name: string;
          showroom_id: string;
          sort?: number;
          updated_at?: string;
        };
        Update: {
          code?: string;
          created_at?: string;
          created_by?: string | null;
          id?: string;
          is_active?: boolean;
          is_default?: boolean;
          is_display?: boolean;
          is_virtual?: boolean;
          name?: string;
          showroom_id?: string;
          sort?: number;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "warehouses_showroom_id_fkey";
            columns: ["showroom_id"];
            isOneToOne: false;
            referencedRelation: "showrooms";
            referencedColumns: ["id"];
          },
        ];
      };
      warranties: {
        Row: {
          code: string;
          created_at: string;
          created_by: string | null;
          ends_on: string | null;
          id: string;
          note: string | null;
          order_id: string;
          order_item_id: string;
          owner_contact_id: string | null;
          product_name: string;
          serial: string | null;
          serial_unit_id: string | null;
          showroom_id: string;
          starts_on: string;
          status: string;
          updated_at: string;
        };
        Insert: {
          code: string;
          created_at?: string;
          created_by?: string | null;
          ends_on?: string | null;
          id?: string;
          note?: string | null;
          order_id: string;
          order_item_id: string;
          owner_contact_id?: string | null;
          product_name: string;
          serial?: string | null;
          serial_unit_id?: string | null;
          showroom_id: string;
          starts_on: string;
          status?: string;
          updated_at?: string;
        };
        Update: {
          code?: string;
          created_at?: string;
          created_by?: string | null;
          ends_on?: string | null;
          id?: string;
          note?: string | null;
          order_id?: string;
          order_item_id?: string;
          owner_contact_id?: string | null;
          product_name?: string;
          serial?: string | null;
          serial_unit_id?: string | null;
          showroom_id?: string;
          starts_on?: string;
          status?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "warranties_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "orders";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "warranties_order_item_id_fkey";
            columns: ["order_item_id"];
            isOneToOne: false;
            referencedRelation: "order_items";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "warranties_owner_contact_id_fkey";
            columns: ["owner_contact_id"];
            isOneToOne: false;
            referencedRelation: "contacts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "warranties_owner_contact_id_fkey";
            columns: ["owner_contact_id"];
            isOneToOne: false;
            referencedRelation: "customer_list";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "warranties_serial_unit_id_fkey";
            columns: ["serial_unit_id"];
            isOneToOne: false;
            referencedRelation: "serial_units";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "warranties_showroom_id_fkey";
            columns: ["showroom_id"];
            isOneToOne: false;
            referencedRelation: "showrooms";
            referencedColumns: ["id"];
          },
        ];
      };
      webhook_events: {
        Row: {
          error: string | null;
          event_type: string | null;
          external_id: string;
          id: number;
          payload: NonNullable<Json>;
          processed_at: string | null;
          provider: string;
          received_at: string;
          showroom_id: string | null;
          signature_valid: boolean;
          status: string;
        };
        Insert: {
          error?: string | null;
          event_type?: string | null;
          external_id: string;
          id?: never;
          payload: NonNullable<Json>;
          processed_at?: string | null;
          provider: string;
          received_at?: string;
          showroom_id?: string | null;
          signature_valid: boolean;
          status?: string;
        };
        Update: {
          error?: string | null;
          event_type?: string | null;
          external_id?: string;
          id?: never;
          payload?: NonNullable<Json>;
          processed_at?: string | null;
          provider?: string;
          received_at?: string;
          showroom_id?: string | null;
          signature_valid?: boolean;
          status?: string;
        };
        Relationships: [
          {
            foreignKeyName: "webhook_events_showroom_id_fkey";
            columns: ["showroom_id"];
            isOneToOne: false;
            referencedRelation: "showrooms";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      activities: {
        Row: {
          actor_id: string | null;
          actor_type: string | null;
          contact_id: string | null;
          household_id: string | null;
          id: number | null;
          lead_id: string | null;
          occurred_at: string | null;
          order_id: string | null;
          payload: Json | null;
          showroom_id: string | null;
          type: string | null;
        };
        Insert: {
          actor_id?: string | null;
          actor_type?: string | null;
          contact_id?: string | null;
          household_id?: string | null;
          id?: number | null;
          lead_id?: string | null;
          occurred_at?: string | null;
          order_id?: string | null;
          payload?: Json | null;
          showroom_id?: string | null;
          type?: string | null;
        };
        Update: {
          actor_id?: string | null;
          actor_type?: string | null;
          contact_id?: string | null;
          household_id?: string | null;
          id?: number | null;
          lead_id?: string | null;
          occurred_at?: string | null;
          order_id?: string | null;
          payload?: Json | null;
          showroom_id?: string | null;
          type?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "events_contact_id_fkey";
            columns: ["contact_id"];
            isOneToOne: false;
            referencedRelation: "contacts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "events_contact_id_fkey";
            columns: ["contact_id"];
            isOneToOne: false;
            referencedRelation: "customer_list";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "events_household_id_fkey";
            columns: ["household_id"];
            isOneToOne: false;
            referencedRelation: "households";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "events_lead_id_fkey";
            columns: ["lead_id"];
            isOneToOne: false;
            referencedRelation: "leads";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "events_showroom_id_fkey";
            columns: ["showroom_id"];
            isOneToOne: false;
            referencedRelation: "showrooms";
            referencedColumns: ["id"];
          },
        ];
      };
      contact_identity_display: {
        Row: {
          contact_id: string | null;
          display: string | null;
          display_masked: string | null;
          id: string | null;
          is_full: boolean | null;
          is_primary: boolean | null;
          is_valid: boolean | null;
          showroom_id: string | null;
          type: string | null;
          verified_at: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "contact_identities_contact_id_fkey";
            columns: ["contact_id"];
            isOneToOne: false;
            referencedRelation: "contacts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "contact_identities_contact_id_fkey";
            columns: ["contact_id"];
            isOneToOne: false;
            referencedRelation: "customer_list";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "contact_identities_showroom_id_fkey";
            columns: ["showroom_id"];
            isOneToOne: false;
            referencedRelation: "showrooms";
            referencedColumns: ["id"];
          },
        ];
      };
      customer_list: {
        Row: {
          country_of_residence: string | null;
          flags: string[] | null;
          full_name: string | null;
          household_id: string | null;
          id: string | null;
          last_interaction_at: string | null;
          lifecycle_stage: string | null;
          open_tasks: number | null;
          orders_count: number | null;
          owned_products: Json | null;
          owner_id: string | null;
          owner_name: string | null;
          province: string | null;
          relation_in_household: string | null;
          showroom_id: string | null;
          stage_since: string | null;
          total_paid: number | null;
        };
        Relationships: [
          {
            foreignKeyName: "contacts_household_id_fkey";
            columns: ["household_id"];
            isOneToOne: false;
            referencedRelation: "households";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "contacts_showroom_id_fkey";
            columns: ["showroom_id"];
            isOneToOne: false;
            referencedRelation: "showrooms";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "customer_lifecycle_owner_id_fkey";
            columns: ["owner_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Functions: {
      active_view_as: {
        Args: Record<PropertyKey, never>;
        Returns: {
          ended_at: string | null;
          expires_at: string;
          id: string;
          owner_id: string;
          showroom_id: string;
          started_at: string;
          target_id: string;
        };
        SetofOptions: {
          from: "*";
          to: "view_as_sessions";
          isOneToOne: true;
          isSetofReturn: false;
        };
      };
      add_contact_note: {
        Args: { p_contact_id: string; p_pinned?: boolean; p_text: string };
        Returns: string;
      };
      add_contact_phone: {
        Args: { p_contact_id: string; p_e164: string; p_masked: string; p_raw: string; p_source?: string };
        Returns: string;
      };
      add_lead_note: { Args: { p_lead_id: string; p_text: string }; Returns: number };
      advance_order: { Args: { p_order_id: string }; Returns: string };
      ai_channel_block: {
        Args: { p_conv: Database["public"]["Tables"]["conversations"]["Row"] };
        Returns: string;
      };
      ai_handles: {
        Args: { p_conv: Database["public"]["Tables"]["conversations"]["Row"] };
        Returns: boolean;
      };
      ai_handoff: {
        Args: { p_create_lead?: boolean; p_reason: string; p_run: string; p_summary?: string };
        Returns: string;
      };
      ai_month_spend: { Args: { p_showroom: string }; Returns: number };
      ai_release: { Args: { p_conversation: string }; Returns: undefined };
      ai_reply_channels: { Args: Record<PropertyKey, never>; Returns: string[] };
      ai_reply_channels_for: { Args: { p_showroom: string }; Returns: string[] };
      ai_takeover: { Args: { p_conversation: string }; Returns: undefined };
      alert_sla_overdue: { Args: Record<PropertyKey, never>; Returns: number };
      apply_task_action: {
        Args: { p_action: string; p_minutes?: number; p_outcome?: string; p_task_id: string; p_user: string };
        Returns: string;
      };
      approval_permission: { Args: { p_type: string }; Returns: string };
      approve_cod: { Args: { p_order_id: string }; Returns: undefined };
      assert_actor_lead: {
        Args: { p_actor: string; p_address_id: string; p_lead_id: string; p_perm: string };
        Returns: {
          assigned_at: string | null;
          assigned_to: string | null;
          budget_range_id: string | null;
          contact_id: string;
          created_at: string;
          created_by: string | null;
          creator_id: string | null;
          deleted_at: string | null;
          first_contact_at: string | null;
          flags: string[];
          id: string;
          keep_surprise: boolean;
          lost_reason_id: string | null;
          occasion_date: string | null;
          occasion_id: string | null;
          product_interest_id: string | null;
          recipient_contact_id: string | null;
          recipient_province: string | null;
          score: number;
          showroom_id: string;
          sla_alerted_at: string | null;
          sla_due_at: string | null;
          source: string;
          source_detail: NonNullable<Json>;
          stage: string;
          updated_at: string;
          window_wait_until: string | null;
        };
        SetofOptions: {
          from: "*";
          to: "leads";
          isOneToOne: true;
          isSetofReturn: false;
        };
      };
      assert_ai_switch: {
        Args: { p_conversation: string };
        Returns: {
          ai_pause_reason: string | null;
          ai_paused_at: string | null;
          ai_paused_by: string | null;
          assigned_at: string | null;
          assigned_to: string | null;
          avatar_checked_at: string | null;
          avatar_url: string | null;
          channel: string;
          contact_id: string | null;
          created_at: string;
          created_by: string | null;
          display_name: string | null;
          done_at: string | null;
          done_by: string | null;
          external_user_id: string;
          id: string;
          last_inbound_at: string | null;
          last_message_at: string | null;
          lead_id: string | null;
          page_id: string;
          showroom_id: string;
          status: string;
          unread_count: number;
          updated_at: string;
        };
        SetofOptions: {
          from: "*";
          to: "conversations";
          isOneToOne: true;
          isSetofReturn: false;
        };
      };
      assert_channel_reply: {
        Args: {
          p_channel: string;
          p_consent_channel: string;
          p_conversation: string;
          p_integration: string;
          p_perm: string;
          p_text: string;
        };
        Returns: {
          ai_pause_reason: string | null;
          ai_paused_at: string | null;
          ai_paused_by: string | null;
          assigned_at: string | null;
          assigned_to: string | null;
          avatar_checked_at: string | null;
          avatar_url: string | null;
          channel: string;
          contact_id: string | null;
          created_at: string;
          created_by: string | null;
          display_name: string | null;
          done_at: string | null;
          done_by: string | null;
          external_user_id: string;
          id: string;
          last_inbound_at: string | null;
          last_message_at: string | null;
          lead_id: string | null;
          page_id: string;
          showroom_id: string;
          status: string;
          unread_count: number;
          updated_at: string;
        };
        SetofOptions: {
          from: "*";
          to: "conversations";
          isOneToOne: true;
          isSetofReturn: false;
        };
      };
      assert_contact_editor: { Args: { p_contact_id: string }; Returns: string };
      assert_integration_writer: { Args: { p_key: string }; Returns: string };
      assert_lead_editor: { Args: { p_lead: Database["public"]["Tables"]["leads"]["Row"] }; Returns: string };
      assert_marketing_writer: { Args: Record<PropertyKey, never>; Returns: string };
      assert_order_editor: {
        Args: { p_order_id: string };
        Returns: {
          backorder_until: string | null;
          balance_due: number | null;
          buyer_contact_id: string;
          cancel_reason: string | null;
          channel: string | null;
          cod_approved_at: string | null;
          cod_approved_by: string | null;
          code: string;
          completed_at: string | null;
          created_at: string;
          created_by: string | null;
          deleted_at: string | null;
          delivery_fee: number;
          deposit_min: number | null;
          discount: number;
          gift_message: string | null;
          hold_until: string | null;
          id: string;
          installation_fee: number;
          is_gift: boolean;
          keep_surprise: boolean;
          lead_id: string | null;
          note: string | null;
          paid_amount: number;
          quote_id: string | null;
          recipient_contact_id: string | null;
          seller_id: string | null;
          ship_district: string | null;
          ship_province: string;
          ship_receiver: string | null;
          ship_street: string | null;
          ship_ward: string | null;
          showroom_id: string;
          status: string;
          stock_issued_at: string | null;
          subtotal: number;
          total: number;
          updated_at: string;
          warehouse_id: string | null;
        };
        SetofOptions: {
          from: "*";
          to: "orders";
          isOneToOne: true;
          isSetofReturn: false;
        };
      };
      assert_writer: { Args: Record<PropertyKey, never>; Returns: string };
      assign_conversation: { Args: { p_assignee: string; p_conversation: string }; Returns: undefined };
      assign_leads: {
        Args: { p_assignee: string; p_lead_ids: string[]; p_reason?: string };
        Returns: number;
      };
      can_see_conversation: {
        Args: { p_conversation: Database["public"]["Tables"]["conversations"]["Row"] };
        Returns: boolean;
      };
      can_view_contact: { Args: { p_contact_id: string }; Returns: boolean };
      can_view_lead: { Args: { p_lead_id: string }; Returns: boolean };
      can_view_order: { Args: { p_order_id: string }; Returns: boolean };
      can_view_sales_of: { Args: { p_user: string }; Returns: boolean };
      cancel_order: { Args: { p_order_id: string; p_reason: string }; Returns: undefined };
      cancel_stock_document: { Args: { p_doc_id: string }; Returns: undefined };
      check_content_stage: {
        Args: { p_row: Database["public"]["Tables"]["content_items"]["Row"] };
        Returns: undefined;
      };
      check_priced: { Args: { p: Json }; Returns: undefined };
      check_request: { Args: Record<PropertyKey, never>; Returns: undefined };
      close_stale_duty_sessions: { Args: Record<PropertyKey, never>; Returns: number };
      contact_blocked: {
        Args: { p_channel: string; p_contact: string; p_purpose: string };
        Returns: boolean;
      };
      create_contact_tag: {
        Args: { p_color?: string; p_contact_id: string; p_label: string };
        Returns: string;
      };
      create_order: {
        Args: {
          p_address_id: string;
          p_channel?: string;
          p_delivery_fee?: number;
          p_discount?: Json;
          p_gift_message?: string;
          p_installation_fee?: number;
          p_lead_id: string;
          p_lines: Json;
          p_note?: string;
        };
        Returns: string;
      };
      create_telegram_link_code: { Args: Record<PropertyKey, never>; Returns: string };
      creator_stats: {
        Args: Record<PropertyKey, never>;
        Returns: {
          creator_id: string;
          leads: number;
          leads_30d: number;
          orders: number;
          revenue: number;
        }[];
      };
      cron_token_ok: { Args: { p_token: string }; Returns: boolean };
      current_price: { Args: { p_at?: string; p_variant_id: string }; Returns: number };
      current_showroom_id: { Args: Record<PropertyKey, never>; Returns: string };
      delete_contact_address: { Args: { p_id: string }; Returns: undefined };
      delete_contact_note: { Args: { p_id: string }; Returns: undefined };
      delete_content_item: { Args: { p_id: string }; Returns: undefined };
      delete_creator: { Args: { p_id: string }; Returns: undefined };
      delete_integration_secret: { Args: { p_key: string; p_name: string }; Returns: boolean };
      delete_order: { Args: { p_order_id: string; p_reason: string }; Returns: undefined };
      delete_tag: { Args: { p_tag_id: string }; Returns: undefined };
      dispatch_ai_replies: { Args: Record<PropertyKey, never>; Returns: undefined };
      dispatch_messenger_reconcile: { Args: Record<PropertyKey, never>; Returns: undefined };
      dispatch_telegram_outbound: { Args: Record<PropertyKey, never>; Returns: undefined };
      effective_uid: { Args: Record<PropertyKey, never>; Returns: string };
      end_duty_for: { Args: { p_user: string }; Returns: boolean };
      expire_campaign_budget_requests: { Args: { p_campaign: string; p_note: string }; Returns: undefined };
      expire_quotes: { Args: Record<PropertyKey, never>; Returns: number };
      export_contact_data: { Args: { p_contact: string }; Returns: Json };
      finish_ai_run: {
        Args: {
          p_action?: string;
          p_error?: string;
          p_run: string;
          p_status: string;
          p_summary?: string;
          p_usage?: Json;
        };
        Returns: undefined;
      };
      finish_channel_reply: {
        Args: { p_error?: string; p_message: string; p_mid: string };
        Returns: undefined;
      };
      finish_messenger_reply: {
        Args: { p_error?: string; p_message: string; p_mid: string };
        Returns: undefined;
      };
      fire_order_rules: { Args: { p_event: string; p_order_id: string }; Returns: number };
      get_integration_secret: {
        Args: { p_key: string; p_name: string; p_showroom: string };
        Returns: string;
      };
      has_perm: { Args: { perm: string }; Returns: boolean };
      has_perm_for: { Args: { perm: string; uid: string }; Returns: boolean };
      has_real_perm: { Args: { perm: string }; Returns: boolean };
      import_check_phones: {
        Args: { p_phones: string[] };
        Returns: {
          e164: string;
          has_open_lead: boolean;
        }[];
      };
      ingest_channel_message: { Args: { p: Json }; Returns: string };
      ingest_lead: { Args: { p: Json }; Returns: Json };
      is_absent_today: { Args: { p_user: string }; Returns: boolean };
      is_owner_user: { Args: { uid: string }; Returns: boolean };
      issue_order_stock: { Args: { p_order_id: string; p_serials?: Json }; Returns: string };
      lead_assignees: {
        Args: Record<PropertyKey, never>;
        Returns: {
          full_name: string;
          id: string;
          receives: boolean;
          uncontacted: number;
        }[];
      };
      lead_receivers: {
        Args: { p_showroom_id: string };
        Returns: {
          full_name: string;
          id: string;
          uncontacted: number;
        }[];
      };
      lease_token_refresh: {
        Args: { p_key: string; p_seconds?: number; p_showroom: string };
        Returns: boolean;
      };
      log_call: {
        Args: {
          p_callback_at?: string;
          p_channel: string;
          p_lead_id: string;
          p_note?: string;
          p_outcome_key: string;
        };
        Returns: string;
      };
      mark_conversation_read: { Args: { p_conversation: string }; Returns: undefined };
      mark_integration_error: {
        Args: { p_key: string; p_message: string; p_showroom: string };
        Returns: undefined;
      };
      mark_lead_lost: { Args: { p_lead_id: string; p_reason_key: string }; Returns: undefined };
      mark_quote_viewed: { Args: { p_token: string }; Returns: undefined };
      market_wait_until: { Args: { p_at: string; p_market: string; p_showroom_id: string }; Returns: string };
      marketing_overview: {
        Args: { p_from: string; p_to: string };
        Returns: {
          budget: number;
          contacted: number;
          converted: number;
          key: string;
          kind: string;
          label: string;
          leads: number;
          lost: number;
          spend: number;
        }[];
      };
      money_text: { Args: { p: number }; Returns: string };
      move_content_item: {
        Args: { p_before?: string; p_id: string; p_post_url?: string; p_status: string };
        Returns: undefined;
      };
      my_permissions: { Args: Record<PropertyKey, never>; Returns: string[] };
      notify_lead_assigners: {
        Args: { p_lead_id: string; p_showroom_id: string; p_title: string };
        Returns: undefined;
      };
      open_customer_lead: { Args: { p_contact: string; p_note?: string }; Returns: Json };
      order_blockers: { Args: { p_order_id: string }; Returns: string[] };
      order_deposit_min: {
        Args: { p_order: Database["public"]["Tables"]["orders"]["Row"] };
        Returns: number;
      };
      order_event: { Args: { p_order_id: string; p_payload: Json; p_type: string }; Returns: undefined };
      order_paid: { Args: { p_order_id: string }; Returns: Record<string, unknown> };
      pct_text: { Args: { p: number }; Returns: string };
      pending_ai_conversations: { Args: { p_limit?: number }; Returns: string[] };
      persist_priced_order: { Args: { p: Json; p_actor: string }; Returns: string };
      persist_quote: { Args: { p: Json; p_actor: string }; Returns: string };
      post_stock_document: { Args: { p_doc_id: string }; Returns: string };
      post_stock_lines: { Args: { p_actor: string; p_doc_id: string }; Returns: undefined };
      process_messenger_backlog: { Args: Record<PropertyKey, never>; Returns: number };
      process_messenger_event: { Args: { p_display_name?: string; p_event_id: number }; Returns: string };
      process_zalo_backlog: { Args: Record<PropertyKey, never>; Returns: number };
      process_zalo_event: {
        Args: { p_display_name?: string; p_event_id: number; p_phone?: Json };
        Returns: string;
      };
      purge_webhook_events: { Args: Record<PropertyKey, never>; Returns: number };
      qualify_conversation: { Args: { p_assignee?: string; p_conversation: string }; Returns: string };
      queue_ai_reply: { Args: { p_run: string; p_text: string }; Returns: Json };
      queue_messenger_reply: {
        Args: { p_conversation: string; p_human_agent?: boolean; p_text: string };
        Returns: Json;
      };
      queue_zalo_reply: {
        Args: { p_confirm_paid?: boolean; p_conversation: string; p_text: string };
        Returns: Json;
      };
      record_campaign_spend: { Args: { p_rows: Json; p_source?: string }; Returns: number };
      record_event: {
        Args: {
          p_actor_type?: string;
          p_contact_id?: string;
          p_lead_id?: string;
          p_payload?: Json;
          p_showroom_id: string;
          p_type: string;
        };
        Returns: number;
      };
      record_payment: {
        Args: {
          p_amount: number;
          p_method: string;
          p_order_id: string;
          p_proof_path?: string;
          p_reference: string;
        };
        Returns: string;
      };
      record_refund: { Args: { p_amount: number; p_order_id: string; p_reference: string }; Returns: string };
      redeem_telegram_link_code: {
        Args: { p_chat_id: number; p_code: string; p_telegram_user_id: number; p_username?: string };
        Returns: string;
      };
      refresh_all_customer_lifecycles: { Args: Record<PropertyKey, never>; Returns: number };
      refresh_customer_lifecycle: { Args: { p_contact: string }; Returns: string };
      refresh_order_contacts: { Args: { p_order_id: string }; Returns: undefined };
      release_expired_holds: { Args: Record<PropertyKey, never>; Returns: number };
      release_order_reservations: { Args: { p_order_id: string; p_reason: string }; Returns: undefined };
      rename_contact: { Args: { p_contact_id: string; p_name: string }; Returns: undefined };
      request_campaign_budget: {
        Args: { p_amount: number; p_campaign: string; p_reason?: string };
        Returns: string;
      };
      reusable_lead_for: { Args: { p_contact: string }; Returns: string };
      reveal_identity: { Args: { p_identity_id: string; p_lead_id?: string }; Returns: string };
      revoke_my_telegram_link: { Args: Record<PropertyKey, never>; Returns: boolean };
      route_conversation: { Args: { p_conversation: string }; Returns: string };
      route_lead: { Args: { p_lead_id: string }; Returns: string };
      route_no_receiver_leads: { Args: { p_showroom_id: string }; Returns: number };
      route_unassigned_conversations: { Args: { p_showroom_id: string }; Returns: number };
      route_waiting_leads: { Args: Record<PropertyKey, never>; Returns: number };
      sales_kpi_month: {
        Args: { p_month: string };
        Returns: {
          full_name: string;
          net: number;
          orders: number;
          reversed: number;
          sold: number;
          target: number;
          user_id: string;
        }[];
      };
      sales_month: { Args: { p_at: string; p_showroom: string }; Returns: string };
      sales_units_month: {
        Args: { p_month: string };
        Returns: {
          delivered: number;
          gifts: number;
          name: string;
          pending: number;
          returned: number;
          sku: string;
          sold: number;
          variant_id: string;
        }[];
      };
      save_campaign: { Args: { p: Json }; Returns: string };
      save_combo: { Args: { p: Json }; Returns: string };
      save_contact_address: { Args: { p: Json }; Returns: string };
      save_content_item: { Args: { p: Json }; Returns: string };
      save_creator: { Args: { p: Json }; Returns: string };
      save_discount_limit: { Args: { p_max_pct: number; p_role_id: string }; Returns: undefined };
      save_landing_page: { Args: { p: Json }; Returns: string };
      save_landing_product: { Args: { p: Json }; Returns: undefined };
      save_policy: { Args: { p: Json }; Returns: string };
      save_product: { Args: { p: Json }; Returns: string };
      save_sales_settings: { Args: { p: Json }; Returns: undefined };
      save_stock_document: { Args: { p: Json }; Returns: string };
      set_consent: {
        Args: {
          p_channel: string;
          p_contact: string;
          p_granted: boolean;
          p_purpose: string;
          p_source?: string;
        };
        Returns: undefined;
      };
      set_contact_note_pinned: { Args: { p_id: string; p_pinned: boolean }; Returns: undefined };
      set_conversation_done: { Args: { p_conversation_id: string; p_done: boolean }; Returns: undefined };
      set_integration_secret: { Args: { p_key: string; p_name: string; p_value: string }; Returns: string };
      set_lead_creator: { Args: { p_code: string; p_lead_id: string }; Returns: undefined };
      set_lead_recipient: {
        Args: { p_lead_id: string; p_name?: string; p_relation?: string; p_self: boolean };
        Returns: string;
      };
      set_low_stock_threshold: {
        Args: { p_threshold: number; p_variant_id: string; p_warehouse_id: string };
        Returns: undefined;
      };
      set_my_duty: { Args: { p_on: boolean }; Returns: Json };
      set_order_backorder: { Args: { p_expected: string; p_order_id: string }; Returns: undefined };
      set_order_warehouse: { Args: { p_order_id: string; p_warehouse_id: string }; Returns: undefined };
      set_policy_status: { Args: { p_policy_key: string; p_status: string }; Returns: undefined };
      set_price: { Args: { p_price: number; p_variant_id: string }; Returns: undefined };
      set_sales_target: { Args: { p_month: string; p_user: string; p_value: number }; Returns: undefined };
      set_telegram_group: {
        Args: { p_active?: boolean; p_chat_id: number; p_purpose: string };
        Returns: string;
      };
      start_ai_run: { Args: { p_conversation: string }; Returns: Json };
      store_integration_token: {
        Args: { p_expires_at?: string; p_key: string; p_name: string; p_showroom: string; p_value: string };
        Returns: undefined;
      };
      sync_lead_from_order: { Args: { p_order_id: string; p_stage: string }; Returns: undefined };
      sync_lifecycle_from_order: { Args: { p_order_id: string; p_stage: string }; Returns: undefined };
      task_action: {
        Args: { p_action: string; p_minutes?: number; p_outcome?: string; p_task_id: string };
        Returns: string;
      };
      telegram_act_as: { Args: { p_user: string }; Returns: undefined };
      telegram_add_note: {
        Args: { p_file_path?: string; p_lead_id: string; p_telegram_user_id: number; p_text: string };
        Returns: number;
      };
      telegram_assign_group: {
        Args: { p_chat_id: number; p_purpose: string; p_telegram_user_id: number; p_title: string };
        Returns: string;
      };
      telegram_task_action: {
        Args: { p_action: string; p_minutes?: number; p_task_id: string; p_telegram_user_id: number };
        Returns: string;
      };
      telegram_user: { Args: { p_telegram_user_id: number }; Returns: string };
      toggle_contact_tag: { Args: { p_contact_id: string; p_tag_id: string }; Returns: boolean };
      update_contact_profile: {
        Args: { p_contact: string; p_country: string; p_province: string; p_relation: string };
        Returns: undefined;
      };
      update_delivery: {
        Args: { p_handover?: boolean; p_note: string; p_order_id: string; p_scheduled_on: string };
        Returns: undefined;
      };
      view_as_header: { Args: Record<PropertyKey, never>; Returns: string };
      whoami: {
        Args: Record<PropertyKey, never>;
        Returns: {
          effective_uid: string;
          real_uid: string;
          view_as_session_id: string;
        }[];
      };
      write_audit: {
        Args: {
          p_action: string;
          p_actor_type?: string;
          p_entity: string;
          p_entity_id: string;
          p_metadata?: Json;
        };
        Returns: undefined;
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    keyof (DefaultSchema["Tables"] & DefaultSchema["Views"]) | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema["Enums"] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    keyof DefaultSchema["CompositeTypes"] | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {},
  },
} as const;
