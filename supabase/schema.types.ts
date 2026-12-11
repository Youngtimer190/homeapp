export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.18"
  }
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      families: {
        Row: {
          created_at: string | null
          family_name: string | null
          id: string
          name: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          family_name?: string | null
          id?: string
          name?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          family_name?: string | null
          id?: string
          name?: string | null
          user_id?: string
        }
        Relationships: []
      }
      meal_base: {
        Row: {
          created_at: string | null
          id: string
          ingredients: string | null
          meal_label: string | null
          name: string | null
          notes: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id: string
          ingredients?: string | null
          meal_label?: string | null
          name?: string | null
          notes?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          ingredients?: string | null
          meal_label?: string | null
          name?: string | null
          notes?: string | null
          user_id?: string
        }
        Relationships: []
      }
      meals: {
        Row: {
          created_at: string | null
          date: string | null
          id: string
          ingredients: string | null
          meal_label: string | null
          name: string
          notes: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          date?: string | null
          id: string
          ingredients?: string | null
          meal_label?: string | null
          name: string
          notes?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          date?: string | null
          id?: string
          ingredients?: string | null
          meal_label?: string | null
          name?: string
          notes?: string | null
          user_id?: string
        }
        Relationships: []
      }
      members: {
        Row: {
          age: number | null
          avatar: string | null
          birthday: string | null
          created_at: string | null
          email: string | null
          id: string
          name: string
          phone: string | null
          responsibilities: string | null
          role: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          age?: number | null
          avatar?: string | null
          birthday?: string | null
          created_at?: string | null
          email?: string | null
          id: string
          name: string
          phone?: string | null
          responsibilities?: string | null
          role?: string | null
          user_id: string
        }
        Update: {
          age?: number | null
          avatar?: string | null
          birthday?: string | null
          created_at?: string | null
          email?: string | null
          id?: string
          name?: string
          phone?: string | null
          responsibilities?: string | null
          role?: string | null
          user_id?: string
        }
        Relationships: []
      }
      pets: {
        Row: {
          age: number | null
          birth_date: string | null
          breed: string | null
          color: string | null
          created_at: string | null
          deworming: string | null
          deworming_date: string | null
          id: string
          last_visit: string | null
          name: string
          next_visit: string | null
          no_next_visit: boolean | null
          notes: string | null
          species: string | null
          tick_protection: string | null
          tick_protection_date: string | null
          user_id: string
          vaccinations: string | null
          vaccinations_date: string | null
          vet: string | null
          weight: number | null
        }
        ComputedFields: never
        Insert: {
          age?: number | null
          birth_date?: string | null
          breed?: string | null
          color?: string | null
          created_at?: string | null
          deworming?: string | null
          deworming_date?: string | null
          id: string
          last_visit?: string | null
          name: string
          next_visit?: string | null
          no_next_visit?: boolean | null
          notes?: string | null
          species?: string | null
          tick_protection?: string | null
          tick_protection_date?: string | null
          user_id: string
          vaccinations?: string | null
          vaccinations_date?: string | null
          vet?: string | null
          weight?: number | null
        }
        Update: {
          age?: number | null
          birth_date?: string | null
          breed?: string | null
          color?: string | null
          created_at?: string | null
          deworming?: string | null
          deworming_date?: string | null
          id?: string
          last_visit?: string | null
          name?: string
          next_visit?: string | null
          no_next_visit?: boolean | null
          notes?: string | null
          species?: string | null
          tick_protection?: string | null
          tick_protection_date?: string | null
          user_id?: string
          vaccinations?: string | null
          vaccinations_date?: string | null
          vet?: string | null
          weight?: number | null
        }
        Relationships: []
      }
      shopping_lists: {
        Row: {
          created_at: string | null
          id: string
          items: Json | null
          name: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id: string
          items?: Json | null
          name: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          items?: Json | null
          name?: string
          user_id?: string
        }
        Relationships: []
      }
      tasks: {
        Row: {
          assigned_to: string | null
          created_at: string | null
          description: string | null
          due_date: string | null
          due_date_end: string | null
          id: string
          priority: string | null
          status: string | null
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          assigned_to?: string | null
          created_at?: string | null
          description?: string | null
          due_date?: string | null
          due_date_end?: string | null
          id: string
          priority?: string | null
          status?: string | null
          title: string
          user_id: string
        }
        Update: {
          assigned_to?: string | null
          created_at?: string | null
          description?: string | null
          due_date?: string | null
          due_date_end?: string | null
          id?: string
          priority?: string | null
          status?: string | null
          title?: string
          user_id?: string
        }
        Relationships: []
      }
      transactions: {
        Row: {
          added_by: string | null
          amount: number
          category: string | null
          created_at: string | null
          date: string | null
          description: string | null
          id: string
          notes: string | null
          type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          added_by?: string | null
          amount?: number
          category?: string | null
          created_at?: string | null
          date?: string | null
          description?: string | null
          id: string
          notes?: string | null
          type: string
          user_id: string
        }
        Update: {
          added_by?: string | null
          amount?: number
          category?: string | null
          created_at?: string | null
          date?: string | null
          description?: string | null
          id?: string
          notes?: string | null
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      vehicles: {
        Row: {
          brand: string | null
          created_at: string | null
          fuel_type: string | null
          id: string
          insurance: string | null
          insurance_company: string | null
          last_service: string | null
          license_plate: string | null
          mileage: number | null
          model: string | null
          name: string | null
          next_service: string | null
          policy_number: string | null
          unlimited_inspection: boolean | null
          user_id: string
          vin: string | null
          year: number | null
        }
        ComputedFields: never
        Insert: {
          brand?: string | null
          created_at?: string | null
          fuel_type?: string | null
          id: string
          insurance?: string | null
          insurance_company?: string | null
          last_service?: string | null
          license_plate?: string | null
          mileage?: number | null
          model?: string | null
          name?: string | null
          next_service?: string | null
          policy_number?: string | null
          unlimited_inspection?: boolean | null
          user_id: string
          vin?: string | null
          year?: number | null
        }
        Update: {
          brand?: string | null
          created_at?: string | null
          fuel_type?: string | null
          id?: string
          insurance?: string | null
          insurance_company?: string | null
          last_service?: string | null
          license_plate?: string | null
          mileage?: number | null
          model?: string | null
          name?: string | null
          next_service?: string | null
          policy_number?: string | null
          unlimited_inspection?: boolean | null
          user_id?: string
          vin?: string | null
          year?: number | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      delete_user_account: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      delete_user_data: { Args: Record<PropertyKey, never>; Returns: undefined }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {},
  },
} as const
