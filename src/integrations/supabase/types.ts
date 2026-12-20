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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      about_team_members: {
        Row: {
          created_at: string
          description: string | null
          display_order: number
          full_name: string
          id: string
          is_active: boolean
          job_title: string
          profile_image: string | null
          social_links: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          display_order?: number
          full_name: string
          id?: string
          is_active?: boolean
          job_title: string
          profile_image?: string | null
          social_links?: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          display_order?: number
          full_name?: string
          id?: string
          is_active?: boolean
          job_title?: string
          profile_image?: string | null
          social_links?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: []
      }
      academy_calendar_notes: {
        Row: {
          body: string
          created_at: string
          id: string
          instructor_id: string
          note_date: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          body?: string
          created_at?: string
          id?: string
          instructor_id: string
          note_date: string
          title: string
          updated_at?: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          instructor_id?: string
          note_date?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      academy_community_posts: {
        Row: {
          author_id: string
          body: string
          course_id: string
          created_at: string
          id: string
        }
        ComputedFields: never
        Insert: {
          author_id: string
          body: string
          course_id: string
          created_at?: string
          id?: string
        }
        Update: {
          author_id?: string
          body?: string
          course_id?: string
          created_at?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "academy_community_posts_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "academy_courses"
            referencedColumns: ["id"]
          },
        ]
      }
      academy_courses: {
        Row: {
          category: string
          created_at: string
          description: string
          duration: string | null
          id: string
          instructor_id: string
          intro_video_url: string | null
          language: string
          level: string
          objectives: string | null
          price: number
          requirements: string | null
          review_reason: string | null
          short_description: string
          status: string
          thumbnail_url: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category: string
          created_at?: string
          description: string
          duration?: string | null
          id?: string
          instructor_id: string
          intro_video_url?: string | null
          language?: string
          level?: string
          objectives?: string | null
          price?: number
          requirements?: string | null
          review_reason?: string | null
          short_description: string
          status?: string
          thumbnail_url?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          category?: string
          created_at?: string
          description?: string
          duration?: string | null
          id?: string
          instructor_id?: string
          intro_video_url?: string | null
          language?: string
          level?: string
          objectives?: string | null
          price?: number
          requirements?: string | null
          review_reason?: string | null
          short_description?: string
          status?: string
          thumbnail_url?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      academy_enrollments: {
        Row: {
          completed_lessons: string[]
          course_id: string
          created_at: string
          id: string
          student_id: string
        }
        ComputedFields: never
        Insert: {
          completed_lessons?: string[]
          course_id: string
          created_at?: string
          id?: string
          student_id: string
        }
        Update: {
          completed_lessons?: string[]
          course_id?: string
          created_at?: string
          id?: string
          student_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "academy_enrollments_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "academy_courses"
            referencedColumns: ["id"]
          },
        ]
      }
      academy_exam_answers: {
        Row: {
          answer_index: number
          created_at: string
          game_id: string
          points: number
          question_index: number
          student_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          answer_index: number
          created_at?: string
          game_id: string
          points: number
          question_index: number
          student_id: string
          updated_at?: string
        }
        Update: {
          answer_index?: number
          created_at?: string
          game_id?: string
          points?: number
          question_index?: number
          student_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "academy_exam_answers_game_id_fkey"
            columns: ["game_id"]
            isOneToOne: false
            referencedRelation: "academy_exam_games"
            referencedColumns: ["id"]
          },
        ]
      }
      academy_exam_games: {
        Row: {
          course_id: string
          created_at: string
          exam_id: string
          id: string
          instructor_id: string
          opened_at: string | null
          phase: string
          question_index: number
          questions: NonNullable<Json>
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          course_id: string
          created_at?: string
          exam_id: string
          id?: string
          instructor_id: string
          opened_at?: string | null
          phase?: string
          question_index?: number
          questions: NonNullable<Json>
          title: string
          updated_at?: string
        }
        Update: {
          course_id?: string
          created_at?: string
          exam_id?: string
          id?: string
          instructor_id?: string
          opened_at?: string | null
          phase?: string
          question_index?: number
          questions?: NonNullable<Json>
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "academy_exam_games_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "academy_courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "academy_exam_games_exam_id_fkey"
            columns: ["exam_id"]
            isOneToOne: false
            referencedRelation: "academy_exams"
            referencedColumns: ["id"]
          },
        ]
      }
      academy_exam_players: {
        Row: {
          created_at: string
          display_name: string
          game_id: string
          student_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_name: string
          game_id: string
          student_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          display_name?: string
          game_id?: string
          student_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "academy_exam_players_game_id_fkey"
            columns: ["game_id"]
            isOneToOne: false
            referencedRelation: "academy_exam_games"
            referencedColumns: ["id"]
          },
        ]
      }
      academy_exams: {
        Row: {
          course_id: string
          created_at: string
          id: string
          questions: NonNullable<Json>
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          course_id: string
          created_at?: string
          id?: string
          questions?: NonNullable<Json>
          title: string
          updated_at?: string
        }
        Update: {
          course_id?: string
          created_at?: string
          id?: string
          questions?: NonNullable<Json>
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "academy_exams_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "academy_courses"
            referencedColumns: ["id"]
          },
        ]
      }
      academy_instructor_follows: {
        Row: {
          created_at: string
          follower_id: string
          instructor_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          follower_id: string
          instructor_id: string
        }
        Update: {
          created_at?: string
          follower_id?: string
          instructor_id?: string
        }
        Relationships: []
      }
      academy_instructor_profiles: {
        Row: {
          certifications: NonNullable<Json>
          education: NonNullable<Json>
          experience: NonNullable<Json>
          freelancer_showcase: Json | null
          portfolio: NonNullable<Json>
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          certifications?: NonNullable<Json>
          education?: NonNullable<Json>
          experience?: NonNullable<Json>
          freelancer_showcase?: Json | null
          portfolio?: NonNullable<Json>
          updated_at?: string
          user_id: string
        }
        Update: {
          certifications?: NonNullable<Json>
          education?: NonNullable<Json>
          experience?: NonNullable<Json>
          freelancer_showcase?: Json | null
          portfolio?: NonNullable<Json>
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      academy_lesson_content: {
        Row: {
          attachment_path: string | null
          lesson_id: string
          text_body: string | null
          video_path: string | null
        }
        ComputedFields: never
        Insert: {
          attachment_path?: string | null
          lesson_id: string
          text_body?: string | null
          video_path?: string | null
        }
        Update: {
          attachment_path?: string | null
          lesson_id?: string
          text_body?: string | null
          video_path?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "academy_lesson_content_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: true
            referencedRelation: "academy_lessons"
            referencedColumns: ["id"]
          },
        ]
      }
      academy_lessons: {
        Row: {
          course_id: string
          created_at: string
          description: string | null
          duration_minutes: number | null
          id: string
          is_preview: boolean
          module: string
          position: number
          title: string
        }
        ComputedFields: never
        Insert: {
          course_id: string
          created_at?: string
          description?: string | null
          duration_minutes?: number | null
          id?: string
          is_preview?: boolean
          module?: string
          position?: number
          title: string
        }
        Update: {
          course_id?: string
          created_at?: string
          description?: string | null
          duration_minutes?: number | null
          id?: string
          is_preview?: boolean
          module?: string
          position?: number
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "academy_lessons_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "academy_courses"
            referencedColumns: ["id"]
          },
        ]
      }
      academy_live_announcements: {
        Row: {
          body: string
          created_at: string
          id: string
          session_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          id?: string
          session_id: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          session_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "academy_live_announcements_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "academy_live_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      academy_live_attendance: {
        Row: {
          created_at: string
          id: string
          joined_at: string
          last_joined_at: string
          left_at: string | null
          removed: boolean
          session_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          joined_at?: string
          last_joined_at?: string
          left_at?: string | null
          removed?: boolean
          session_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          joined_at?: string
          last_joined_at?: string
          left_at?: string | null
          removed?: boolean
          session_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "academy_live_attendance_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "academy_live_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      academy_live_invites: {
        Row: {
          created_at: string
          id: string
          session_id: string
          student_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          session_id: string
          student_id: string
        }
        Update: {
          created_at?: string
          id?: string
          session_id?: string
          student_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "academy_live_invites_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "academy_live_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      academy_live_sessions: {
        Row: {
          allow_camera: boolean
          allow_microphone: boolean
          chat_enabled: boolean
          course_id: string
          created_at: string
          description: string | null
          duration_minutes: number
          ended_at: string | null
          id: string
          instructor_id: string
          meeting_url: string | null
          notes: string | null
          started_at: string | null
          starts_at: string
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          allow_camera?: boolean
          allow_microphone?: boolean
          chat_enabled?: boolean
          course_id: string
          created_at?: string
          description?: string | null
          duration_minutes?: number
          ended_at?: string | null
          id?: string
          instructor_id: string
          meeting_url?: string | null
          notes?: string | null
          started_at?: string | null
          starts_at: string
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          allow_camera?: boolean
          allow_microphone?: boolean
          chat_enabled?: boolean
          course_id?: string
          created_at?: string
          description?: string | null
          duration_minutes?: number
          ended_at?: string | null
          id?: string
          instructor_id?: string
          meeting_url?: string | null
          notes?: string | null
          started_at?: string | null
          starts_at?: string
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "academy_live_sessions_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "academy_courses"
            referencedColumns: ["id"]
          },
        ]
      }
      academy_payments: {
        Row: {
          amount: number
          confirmed_by: string
          created_at: string
          enrollment_id: string
          id: string
          instructor_id: string
          payment_reference: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          confirmed_by: string
          created_at?: string
          enrollment_id: string
          id?: string
          instructor_id: string
          payment_reference: string
        }
        Update: {
          amount?: number
          confirmed_by?: string
          created_at?: string
          enrollment_id?: string
          id?: string
          instructor_id?: string
          payment_reference?: string
        }
        Relationships: [
          {
            foreignKeyName: "academy_payments_enrollment_id_fkey"
            columns: ["enrollment_id"]
            isOneToOne: true
            referencedRelation: "academy_enrollments"
            referencedColumns: ["id"]
          },
        ]
      }
      academy_withdrawals: {
        Row: {
          amount: number
          created_at: string
          destination: string
          fee_amount: number
          id: string
          instructor_id: string
          net_amount: number
          payment_reference: string | null
          review_note: string | null
          reviewed_by: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          destination: string
          fee_amount: number
          id?: string
          instructor_id: string
          net_amount: number
          payment_reference?: string | null
          review_note?: string | null
          reviewed_by?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          amount?: number
          created_at?: string
          destination?: string
          fee_amount?: number
          id?: string
          instructor_id?: string
          net_amount?: number
          payment_reference?: string | null
          review_note?: string | null
          reviewed_by?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      accepted_deliveries: {
        Row: {
          accepted_at: string | null
          amount: number
          buyer_id: string
          created_at: string | null
          delivery_id: string
          freelancer_id: string
          id: string
          order_id: string
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string | null
          amount?: number
          buyer_id: string
          created_at?: string | null
          delivery_id: string
          freelancer_id: string
          id?: string
          order_id: string
        }
        Update: {
          accepted_at?: string | null
          amount?: number
          buyer_id?: string
          created_at?: string | null
          delivery_id?: string
          freelancer_id?: string
          id?: string
          order_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "accepted_deliveries_delivery_id_fkey"
            columns: ["delivery_id"]
            isOneToOne: false
            referencedRelation: "order_deliveries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "accepted_deliveries_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      admin_action_logs: {
        Row: {
          action: string
          admin_id: string
          created_at: string
          id: string
          metadata: Json | null
          target_id: string | null
          target_table: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          admin_id: string
          created_at?: string
          id?: string
          metadata?: Json | null
          target_id?: string | null
          target_table?: string | null
        }
        Update: {
          action?: string
          admin_id?: string
          created_at?: string
          id?: string
          metadata?: Json | null
          target_id?: string | null
          target_table?: string | null
        }
        Relationships: []
      }
      admin_announcements: {
        Row: {
          audience: string
          created_at: string
          created_by: string | null
          id: string
          message: string
          severity: string
          title: string
        }
        ComputedFields: never
        Insert: {
          audience?: string
          created_at?: string
          created_by?: string | null
          id?: string
          message: string
          severity?: string
          title: string
        }
        Update: {
          audience?: string
          created_at?: string
          created_by?: string | null
          id?: string
          message?: string
          severity?: string
          title?: string
        }
        Relationships: []
      }
      blog_categories: {
        Row: {
          created_at: string
          description: string | null
          id: string
          name: string
          slug: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          name: string
          slug: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          name?: string
          slug?: string
        }
        Relationships: []
      }
      blog_posts: {
        Row: {
          author_image_url: string | null
          author_name: string | null
          author_title: string | null
          category_id: string | null
          content: NonNullable<Json>
          cover_image_url: string | null
          created_at: string
          created_by: string | null
          excerpt: string | null
          id: string
          published_at: string | null
          slug: string
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          author_image_url?: string | null
          author_name?: string | null
          author_title?: string | null
          category_id?: string | null
          content?: NonNullable<Json>
          cover_image_url?: string | null
          created_at?: string
          created_by?: string | null
          excerpt?: string | null
          id?: string
          published_at?: string | null
          slug: string
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          author_image_url?: string | null
          author_name?: string | null
          author_title?: string | null
          category_id?: string | null
          content?: NonNullable<Json>
          cover_image_url?: string | null
          created_at?: string
          created_by?: string | null
          excerpt?: string | null
          id?: string
          published_at?: string | null
          slug?: string
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "blog_posts_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "blog_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      blue_tick_action_history: {
        Row: {
          action: string
          actor_id: string
          application_id: string | null
          created_at: string
          id: string
          metadata: NonNullable<Json>
          reason: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id: string
          application_id?: string | null
          created_at?: string
          id?: string
          metadata?: NonNullable<Json>
          reason?: string | null
          user_id: string
        }
        Update: {
          action?: string
          actor_id?: string
          application_id?: string | null
          created_at?: string
          id?: string
          metadata?: NonNullable<Json>
          reason?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "blue_tick_action_history_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: false
            referencedRelation: "blue_tick_applications"
            referencedColumns: ["id"]
          },
        ]
      }
      blue_tick_applications: {
        Row: {
          admin_notes: string | null
          created_at: string
          current_step: number
          eligibility_snapshot: NonNullable<Json>
          experience: string | null
          freelancer_id: string
          id: string
          id_back_url: string | null
          id_front_url: string | null
          id_type: string | null
          identity_verified: boolean
          liveness_status: string
          more_info_request: string | null
          persona_inquiry_id: string | null
          portfolio_links: string[] | null
          project_summary: string | null
          reason: string
          rejection_reason: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          selfie_url: string | null
          social_links: NonNullable<Json>
          specialties: string[]
          status: string
          submitted_at: string | null
          updated_at: string
          user_id: string
          years_experience: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          created_at?: string
          current_step?: number
          eligibility_snapshot?: NonNullable<Json>
          experience?: string | null
          freelancer_id: string
          id?: string
          id_back_url?: string | null
          id_front_url?: string | null
          id_type?: string | null
          identity_verified?: boolean
          liveness_status?: string
          more_info_request?: string | null
          persona_inquiry_id?: string | null
          portfolio_links?: string[] | null
          project_summary?: string | null
          reason?: string
          rejection_reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          selfie_url?: string | null
          social_links?: NonNullable<Json>
          specialties?: string[]
          status?: string
          submitted_at?: string | null
          updated_at?: string
          user_id: string
          years_experience?: string | null
        }
        Update: {
          admin_notes?: string | null
          created_at?: string
          current_step?: number
          eligibility_snapshot?: NonNullable<Json>
          experience?: string | null
          freelancer_id?: string
          id?: string
          id_back_url?: string | null
          id_front_url?: string | null
          id_type?: string | null
          identity_verified?: boolean
          liveness_status?: string
          more_info_request?: string | null
          persona_inquiry_id?: string | null
          portfolio_links?: string[] | null
          project_summary?: string | null
          reason?: string
          rejection_reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          selfie_url?: string | null
          social_links?: NonNullable<Json>
          specialties?: string[]
          status?: string
          submitted_at?: string | null
          updated_at?: string
          user_id?: string
          years_experience?: string | null
        }
        Relationships: []
      }
      buyer_follows: {
        Row: {
          buyer_id: string
          created_at: string
          follower_id: string
          notify: boolean
        }
        ComputedFields: never
        Insert: {
          buyer_id: string
          created_at?: string
          follower_id: string
          notify?: boolean
        }
        Update: {
          buyer_id?: string
          created_at?: string
          follower_id?: string
          notify?: boolean
        }
        Relationships: []
      }
      buyer_support_tickets: {
        Row: {
          category: string | null
          created_at: string | null
          id: string
          message: string
          status: Database["public"]["Enums"]["ticket_status"] | null
          subject: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          created_at?: string | null
          id?: string
          message: string
          status?: Database["public"]["Enums"]["ticket_status"] | null
          subject: string
          user_id: string
        }
        Update: {
          category?: string | null
          created_at?: string | null
          id?: string
          message?: string
          status?: Database["public"]["Enums"]["ticket_status"] | null
          subject?: string
          user_id?: string
        }
        Relationships: []
      }
      buyers: {
        Row: {
          created_at: string | null
          id: string
          industry: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          industry?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          industry?: string | null
          user_id?: string
        }
        Relationships: []
      }
      connection_requests: {
        Row: {
          conversation_id: string | null
          created_at: string
          freelancer_id: string
          gig_id: string | null
          id: string
          message: string
          requester_id: string
          responded_at: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          conversation_id?: string | null
          created_at?: string
          freelancer_id: string
          gig_id?: string | null
          id?: string
          message: string
          requester_id: string
          responded_at?: string | null
          status?: string
        }
        Update: {
          conversation_id?: string | null
          created_at?: string
          freelancer_id?: string
          gig_id?: string | null
          id?: string
          message?: string
          requester_id?: string
          responded_at?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "connection_requests_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "connection_requests_gig_id_fkey"
            columns: ["gig_id"]
            isOneToOne: false
            referencedRelation: "gigs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "connection_requests_gig_id_fkey"
            columns: ["gig_id"]
            isOneToOne: false
            referencedRelation: "public_gig_rating_stats"
            referencedColumns: ["gig_id"]
          },
        ]
      }
      conversations: {
        Row: {
          buyer_id: string
          created_at: string | null
          freelancer_id: string
          id: string
        }
        ComputedFields: never
        Insert: {
          buyer_id: string
          created_at?: string | null
          freelancer_id: string
          id?: string
        }
        Update: {
          buyer_id?: string
          created_at?: string | null
          freelancer_id?: string
          id?: string
        }
        Relationships: []
      }
      dispute_messages: {
        Row: {
          attachment_url: string | null
          body: string
          created_at: string
          dispute_id: string
          id: string
          sender_id: string
          sender_role: Database["public"]["Enums"]["dispute_sender_role"]
        }
        ComputedFields: never
        Insert: {
          attachment_url?: string | null
          body?: string
          created_at?: string
          dispute_id: string
          id?: string
          sender_id: string
          sender_role: Database["public"]["Enums"]["dispute_sender_role"]
        }
        Update: {
          attachment_url?: string | null
          body?: string
          created_at?: string
          dispute_id?: string
          id?: string
          sender_id?: string
          sender_role?: Database["public"]["Enums"]["dispute_sender_role"]
        }
        Relationships: [
          {
            foreignKeyName: "dispute_messages_dispute_id_fkey"
            columns: ["dispute_id"]
            isOneToOne: false
            referencedRelation: "disputes"
            referencedColumns: ["id"]
          },
        ]
      }
      disputes: {
        Row: {
          buyer_id: string
          created_at: string | null
          details: string | null
          freelancer_id: string
          id: string
          order_id: string
          reason: string
          resolution: string | null
          resolved_at: string | null
          resolved_by: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          buyer_id: string
          created_at?: string | null
          details?: string | null
          freelancer_id: string
          id?: string
          order_id: string
          reason: string
          resolution?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          status?: string
        }
        Update: {
          buyer_id?: string
          created_at?: string | null
          details?: string | null
          freelancer_id?: string
          id?: string
          order_id?: string
          reason?: string
          resolution?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "disputes_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      email_notification_outbox: {
        Row: {
          attempts: number
          created_at: string
          event_key: string
          function_name: string
          id: string
          last_error: string | null
          next_attempt_at: string
          payload: NonNullable<Json>
          provider_id: string | null
          request_id: number | null
          requested_at: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          created_at?: string
          event_key: string
          function_name: string
          id?: string
          last_error?: string | null
          next_attempt_at?: string
          payload: NonNullable<Json>
          provider_id?: string | null
          request_id?: number | null
          requested_at?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          attempts?: number
          created_at?: string
          event_key?: string
          function_name?: string
          id?: string
          last_error?: string | null
          next_attempt_at?: string
          payload?: NonNullable<Json>
          provider_id?: string | null
          request_id?: number | null
          requested_at?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      Fivesom_ad: {
        Row: {
          audience: string
          created_at: string
          created_by: string | null
          cta_color: string
          cta_position: string
          cta_size: string
          cta_style: string
          cta_text: string | null
          cta_url: string | null
          focal_x: number
          focal_y: number
          id: string
          is_active: boolean
          media_path: string
          media_type: string
          placement: string
          title: string
          updated_at: string
          zoom: number
        }
        ComputedFields: never
        Insert: {
          audience?: string
          created_at?: string
          created_by?: string | null
          cta_color?: string
          cta_position?: string
          cta_size?: string
          cta_style?: string
          cta_text?: string | null
          cta_url?: string | null
          focal_x?: number
          focal_y?: number
          id?: string
          is_active?: boolean
          media_path: string
          media_type: string
          placement: string
          title: string
          updated_at?: string
          zoom?: number
        }
        Update: {
          audience?: string
          created_at?: string
          created_by?: string | null
          cta_color?: string
          cta_position?: string
          cta_size?: string
          cta_style?: string
          cta_text?: string | null
          cta_url?: string | null
          focal_x?: number
          focal_y?: number
          id?: string
          is_active?: boolean
          media_path?: string
          media_type?: string
          placement?: string
          title?: string
          updated_at?: string
          zoom?: number
        }
        Relationships: []
      }
      freelancer_faqs: {
        Row: {
          answer: string
          created_at: string | null
          freelancer_id: string
          id: string
          question: string
        }
        ComputedFields: never
        Insert: {
          answer: string
          created_at?: string | null
          freelancer_id: string
          id?: string
          question: string
        }
        Update: {
          answer?: string
          created_at?: string | null
          freelancer_id?: string
          id?: string
          question?: string
        }
        Relationships: [
          {
            foreignKeyName: "freelancer_faqs_freelancer_id_fkey"
            columns: ["freelancer_id"]
            isOneToOne: false
            referencedRelation: "freelancers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "freelancer_faqs_freelancer_id_fkey"
            columns: ["freelancer_id"]
            isOneToOne: false
            referencedRelation: "public_freelancers"
            referencedColumns: ["id"]
          },
        ]
      }
      freelancer_portfolio: {
        Row: {
          created_at: string
          freelancer_id: string
          id: string
          media_type: string
          media_url: string
          position: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          freelancer_id: string
          id?: string
          media_type: string
          media_url: string
          position?: number
        }
        Update: {
          created_at?: string
          freelancer_id?: string
          id?: string
          media_type?: string
          media_url?: string
          position?: number
        }
        Relationships: []
      }
      freelancer_support_tickets: {
        Row: {
          category: string | null
          created_at: string | null
          id: string
          message: string
          status: Database["public"]["Enums"]["ticket_status"] | null
          subject: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          created_at?: string | null
          id?: string
          message: string
          status?: Database["public"]["Enums"]["ticket_status"] | null
          subject: string
          user_id: string
        }
        Update: {
          category?: string | null
          created_at?: string | null
          id?: string
          message?: string
          status?: Database["public"]["Enums"]["ticket_status"] | null
          subject?: string
          user_id?: string
        }
        Relationships: []
      }
      freelancers: {
        Row: {
          bio: string | null
          blue_tick_granted_at: string | null
          blue_tick_removed_at: string | null
          blue_tick_removed_reason: string | null
          completed_orders: number | null
          created_at: string | null
          education_level: string | null
          has_blue_tick: boolean
          id: string
          is_featured: boolean | null
          is_verified: boolean | null
          professional_title: string | null
          ranking_score: number | null
          rating: number | null
          skills: string[] | null
          software_tools: Json | null
          stripe_account_id: string | null
          stripe_charges_enabled: boolean
          stripe_details_submitted: boolean
          stripe_onboarded_at: string | null
          stripe_payouts_enabled: boolean
          total_earnings: number | null
          user_id: string
          verification_removal_reason: string | null
          verification_removed_at: string | null
          verification_removed_by: string | null
          verified_at: string | null
          vip_expires_at: string | null
          vip_started_at: string | null
          vip_tier: Database["public"]["Enums"]["vip_tier"] | null
          years_experience: string | null
        }
        ComputedFields: never
        Insert: {
          bio?: string | null
          blue_tick_granted_at?: string | null
          blue_tick_removed_at?: string | null
          blue_tick_removed_reason?: string | null
          completed_orders?: number | null
          created_at?: string | null
          education_level?: string | null
          has_blue_tick?: boolean
          id?: string
          is_featured?: boolean | null
          is_verified?: boolean | null
          professional_title?: string | null
          ranking_score?: number | null
          rating?: number | null
          skills?: string[] | null
          software_tools?: Json | null
          stripe_account_id?: string | null
          stripe_charges_enabled?: boolean
          stripe_details_submitted?: boolean
          stripe_onboarded_at?: string | null
          stripe_payouts_enabled?: boolean
          total_earnings?: number | null
          user_id: string
          verification_removal_reason?: string | null
          verification_removed_at?: string | null
          verification_removed_by?: string | null
          verified_at?: string | null
          vip_expires_at?: string | null
          vip_started_at?: string | null
          vip_tier?: Database["public"]["Enums"]["vip_tier"] | null
          years_experience?: string | null
        }
        Update: {
          bio?: string | null
          blue_tick_granted_at?: string | null
          blue_tick_removed_at?: string | null
          blue_tick_removed_reason?: string | null
          completed_orders?: number | null
          created_at?: string | null
          education_level?: string | null
          has_blue_tick?: boolean
          id?: string
          is_featured?: boolean | null
          is_verified?: boolean | null
          professional_title?: string | null
          ranking_score?: number | null
          rating?: number | null
          skills?: string[] | null
          software_tools?: Json | null
          stripe_account_id?: string | null
          stripe_charges_enabled?: boolean
          stripe_details_submitted?: boolean
          stripe_onboarded_at?: string | null
          stripe_payouts_enabled?: boolean
          total_earnings?: number | null
          user_id?: string
          verification_removal_reason?: string | null
          verification_removed_at?: string | null
          verification_removed_by?: string | null
          verified_at?: string | null
          vip_expires_at?: string | null
          vip_started_at?: string | null
          vip_tier?: Database["public"]["Enums"]["vip_tier"] | null
          years_experience?: string | null
        }
        Relationships: []
      }
      gig_media: {
        Row: {
          created_at: string | null
          file_type: Database["public"]["Enums"]["media_type"]
          file_url: string
          gig_id: string
          id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          file_type?: Database["public"]["Enums"]["media_type"]
          file_url: string
          gig_id: string
          id?: string
        }
        Update: {
          created_at?: string | null
          file_type?: Database["public"]["Enums"]["media_type"]
          file_url?: string
          gig_id?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "gig_media_gig_id_fkey"
            columns: ["gig_id"]
            isOneToOne: false
            referencedRelation: "gigs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gig_media_gig_id_fkey"
            columns: ["gig_id"]
            isOneToOne: false
            referencedRelation: "public_gig_rating_stats"
            referencedColumns: ["gig_id"]
          },
        ]
      }
      gig_packages: {
        Row: {
          created_at: string | null
          delivery_time: string | null
          features: string[] | null
          gig_id: string
          id: string
          is_active: boolean | null
          name: string
          package_type: string
          price: number
          revisions: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          delivery_time?: string | null
          features?: string[] | null
          gig_id: string
          id?: string
          is_active?: boolean | null
          name: string
          package_type: string
          price?: number
          revisions?: string | null
        }
        Update: {
          created_at?: string | null
          delivery_time?: string | null
          features?: string[] | null
          gig_id?: string
          id?: string
          is_active?: boolean | null
          name?: string
          package_type?: string
          price?: number
          revisions?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "gig_packages_gig_id_fkey"
            columns: ["gig_id"]
            isOneToOne: false
            referencedRelation: "gigs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gig_packages_gig_id_fkey"
            columns: ["gig_id"]
            isOneToOne: false
            referencedRelation: "public_gig_rating_stats"
            referencedColumns: ["gig_id"]
          },
        ]
      }
      gig_review_history: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string
          feedback: string | null
          freelancer_user_id: string | null
          gig_id: string
          id: string
          issues: string[]
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string
          feedback?: string | null
          freelancer_user_id?: string | null
          gig_id: string
          id?: string
          issues?: string[]
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string
          feedback?: string | null
          freelancer_user_id?: string | null
          gig_id?: string
          id?: string
          issues?: string[]
        }
        Relationships: [
          {
            foreignKeyName: "gig_review_history_gig_id_fkey"
            columns: ["gig_id"]
            isOneToOne: false
            referencedRelation: "gigs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gig_review_history_gig_id_fkey"
            columns: ["gig_id"]
            isOneToOne: false
            referencedRelation: "public_gig_rating_stats"
            referencedColumns: ["gig_id"]
          },
        ]
      }
      gig_reviews: {
        Row: {
          buyer_id: string
          comment: string | null
          created_at: string | null
          gig_id: string
          id: string
          order_id: string | null
          rating: number
        }
        ComputedFields: never
        Insert: {
          buyer_id: string
          comment?: string | null
          created_at?: string | null
          gig_id: string
          id?: string
          order_id?: string | null
          rating: number
        }
        Update: {
          buyer_id?: string
          comment?: string | null
          created_at?: string | null
          gig_id?: string
          id?: string
          order_id?: string | null
          rating?: number
        }
        Relationships: [
          {
            foreignKeyName: "gig_reviews_gig_id_fkey"
            columns: ["gig_id"]
            isOneToOne: false
            referencedRelation: "gigs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gig_reviews_gig_id_fkey"
            columns: ["gig_id"]
            isOneToOne: false
            referencedRelation: "public_gig_rating_stats"
            referencedColumns: ["gig_id"]
          },
          {
            foreignKeyName: "gig_reviews_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      gigs: {
        Row: {
          base_price: number
          buyer_requirements: string | null
          category_id: string | null
          category_slug: string | null
          created_at: string | null
          delivery_time_days: number | null
          description: string
          explore_position: number | null
          freelancer_id: string
          id: string
          images: string[] | null
          is_vip: boolean
          review_deadline: string | null
          review_feedback: string | null
          review_issues: string[]
          review_status: string
          reviewed_at: string | null
          reviewed_by: string | null
          slug: string | null
          status: Database["public"]["Enums"]["gig_status"] | null
          subcategory_id: string | null
          subcategory_slug: string | null
          submitted_at: string | null
          tags: string[] | null
          thumbnail_url: string | null
          title: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          base_price?: number
          buyer_requirements?: string | null
          category_id?: string | null
          category_slug?: string | null
          created_at?: string | null
          delivery_time_days?: number | null
          description?: string
          explore_position?: number | null
          freelancer_id: string
          id?: string
          images?: string[] | null
          is_vip?: boolean
          review_deadline?: string | null
          review_feedback?: string | null
          review_issues?: string[]
          review_status?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          slug?: string | null
          status?: Database["public"]["Enums"]["gig_status"] | null
          subcategory_id?: string | null
          subcategory_slug?: string | null
          submitted_at?: string | null
          tags?: string[] | null
          thumbnail_url?: string | null
          title: string
          updated_at?: string | null
        }
        Update: {
          base_price?: number
          buyer_requirements?: string | null
          category_id?: string | null
          category_slug?: string | null
          created_at?: string | null
          delivery_time_days?: number | null
          description?: string
          explore_position?: number | null
          freelancer_id?: string
          id?: string
          images?: string[] | null
          is_vip?: boolean
          review_deadline?: string | null
          review_feedback?: string | null
          review_issues?: string[]
          review_status?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          slug?: string | null
          status?: Database["public"]["Enums"]["gig_status"] | null
          subcategory_id?: string | null
          subcategory_slug?: string | null
          submitted_at?: string | null
          tags?: string[] | null
          thumbnail_url?: string | null
          title?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "gigs_freelancer_id_fkey"
            columns: ["freelancer_id"]
            isOneToOne: false
            referencedRelation: "freelancers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gigs_freelancer_id_fkey"
            columns: ["freelancer_id"]
            isOneToOne: false
            referencedRelation: "public_freelancers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gigs_subcategory_id_fkey"
            columns: ["subcategory_id"]
            isOneToOne: false
            referencedRelation: "subcategories"
            referencedColumns: ["id"]
          },
        ]
      }
      human_verifications: {
        Row: {
          updated_at: string
          user_id: string
          verified_until: string
        }
        ComputedFields: never
        Insert: {
          updated_at?: string
          user_id: string
          verified_until: string
        }
        Update: {
          updated_at?: string
          user_id?: string
          verified_until?: string
        }
        Relationships: []
      }
      instructor_applications: {
        Row: {
          availability_days: string[]
          availability_times: string | null
          background: string
          bio: string
          certificate_paths: string[]
          city: string
          country: string
          created_at: string
          date_of_birth: string | null
          display_name: string
          expertise: string
          id: string
          id_document_path: string
          internal_notes: string | null
          intro_video_path: string
          intro_video_paths: string[]
          legal_name: string
          links: string | null
          phone: string
          plan: string
          qualifications: string | null
          review_reason: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          selfie_path: string | null
          status: string
          student_levels: string[]
          subjects: string
          taught_before: boolean
          teaching_languages: string[]
          time_zone: string | null
          updated_at: string
          user_id: string
          why_qualified: string
          years_experience: number
        }
        ComputedFields: never
        Insert: {
          availability_days?: string[]
          availability_times?: string | null
          background: string
          bio: string
          certificate_paths?: string[]
          city: string
          country: string
          created_at?: string
          date_of_birth?: string | null
          display_name: string
          expertise: string
          id?: string
          id_document_path: string
          internal_notes?: string | null
          intro_video_path: string
          intro_video_paths?: string[]
          legal_name: string
          links?: string | null
          phone: string
          plan: string
          qualifications?: string | null
          review_reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          selfie_path?: string | null
          status?: string
          student_levels?: string[]
          subjects: string
          taught_before?: boolean
          teaching_languages?: string[]
          time_zone?: string | null
          updated_at?: string
          user_id: string
          why_qualified: string
          years_experience?: number
        }
        Update: {
          availability_days?: string[]
          availability_times?: string | null
          background?: string
          bio?: string
          certificate_paths?: string[]
          city?: string
          country?: string
          created_at?: string
          date_of_birth?: string | null
          display_name?: string
          expertise?: string
          id?: string
          id_document_path?: string
          internal_notes?: string | null
          intro_video_path?: string
          intro_video_paths?: string[]
          legal_name?: string
          links?: string | null
          phone?: string
          plan?: string
          qualifications?: string | null
          review_reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          selfie_path?: string | null
          status?: string
          student_levels?: string[]
          subjects?: string
          taught_before?: boolean
          teaching_languages?: string[]
          time_zone?: string | null
          updated_at?: string
          user_id?: string
          why_qualified?: string
          years_experience?: number
        }
        Relationships: []
      }
      job_agreements: {
        Row: {
          application_id: string
          buyer_id: string
          created_at: string
          deliverables: string
          delivery_days: number
          freelancer_accepted_at: string | null
          freelancer_id: string
          freelancer_user_id: string
          id: string
          job_id: string
          order_id: string | null
          price: number
          scope: string
          status: string
          terms_confirmed: boolean
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          application_id: string
          buyer_id: string
          created_at?: string
          deliverables: string
          delivery_days: number
          freelancer_accepted_at?: string | null
          freelancer_id: string
          freelancer_user_id: string
          id?: string
          job_id: string
          order_id?: string | null
          price: number
          scope: string
          status?: string
          terms_confirmed?: boolean
          title: string
          updated_at?: string
        }
        Update: {
          application_id?: string
          buyer_id?: string
          created_at?: string
          deliverables?: string
          delivery_days?: number
          freelancer_accepted_at?: string | null
          freelancer_id?: string
          freelancer_user_id?: string
          id?: string
          job_id?: string
          order_id?: string | null
          price?: number
          scope?: string
          status?: string
          terms_confirmed?: boolean
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "job_agreements_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: true
            referencedRelation: "job_applications"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "job_agreements_freelancer_id_fkey"
            columns: ["freelancer_id"]
            isOneToOne: false
            referencedRelation: "freelancers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "job_agreements_freelancer_id_fkey"
            columns: ["freelancer_id"]
            isOneToOne: false
            referencedRelation: "public_freelancers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "job_agreements_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "jobs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "job_agreements_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: true
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      job_applications: {
        Row: {
          answers: NonNullable<Json>
          created_at: string
          cv_path: string
          cv_snapshot: NonNullable<Json>
          delivery_days: number
          freelancer_id: string
          freelancer_user_id: string
          id: string
          job_id: string
          proposal: string
          proposed_price: number
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          answers?: NonNullable<Json>
          created_at?: string
          cv_path: string
          cv_snapshot: NonNullable<Json>
          delivery_days: number
          freelancer_id: string
          freelancer_user_id: string
          id?: string
          job_id: string
          proposal: string
          proposed_price: number
          status?: string
          updated_at?: string
        }
        Update: {
          answers?: NonNullable<Json>
          created_at?: string
          cv_path?: string
          cv_snapshot?: NonNullable<Json>
          delivery_days?: number
          freelancer_id?: string
          freelancer_user_id?: string
          id?: string
          job_id?: string
          proposal?: string
          proposed_price?: number
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "job_applications_freelancer_id_fkey"
            columns: ["freelancer_id"]
            isOneToOne: false
            referencedRelation: "freelancers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "job_applications_freelancer_id_fkey"
            columns: ["freelancer_id"]
            isOneToOne: false
            referencedRelation: "public_freelancers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "job_applications_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "jobs"
            referencedColumns: ["id"]
          },
        ]
      }
      job_review_history: {
        Row: {
          action: string
          actor_id: string
          created_at: string
          feedback: string | null
          id: string
          job_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id: string
          created_at?: string
          feedback?: string | null
          id?: string
          job_id: string
        }
        Update: {
          action?: string
          actor_id?: string
          created_at?: string
          feedback?: string | null
          id?: string
          job_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "job_review_history_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "jobs"
            referencedColumns: ["id"]
          },
        ]
      }
      jobs: {
        Row: {
          additional_requirements: string
          application_deadline: string | null
          attachments: NonNullable<Json>
          budget_max: number
          budget_min: number
          buyer_id: string
          category: string
          created_at: string
          currency: string
          deliverables: string
          delivery_date: string | null
          description: string
          duration: string
          experience: string
          freelancer_count: string
          id: string
          languages: string[]
          milestones: string
          overdue_notified_at: string | null
          payment_type: string
          project_type: string
          published_at: string | null
          push_notified_at: string | null
          questions: string[]
          reminder_sent_at: string | null
          requirements: string
          review_deadline: string | null
          review_feedback: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          skills: string[]
          start_date: string | null
          status: string
          submitted_at: string | null
          title: string
          updated_at: string
          work_location: string
          jobs_validate: undefined | null
        }
        ComputedFields: "jobs_validate"
        Insert: {
          additional_requirements?: string
          application_deadline?: string | null
          attachments?: NonNullable<Json>
          budget_max?: number
          budget_min?: number
          buyer_id: string
          category?: string
          created_at?: string
          currency?: string
          deliverables?: string
          delivery_date?: string | null
          description?: string
          duration?: string
          experience?: string
          freelancer_count?: string
          id?: string
          languages?: string[]
          milestones?: string
          overdue_notified_at?: string | null
          payment_type?: string
          project_type?: string
          published_at?: string | null
          push_notified_at?: string | null
          questions?: string[]
          reminder_sent_at?: string | null
          requirements?: string
          review_deadline?: string | null
          review_feedback?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          skills?: string[]
          start_date?: string | null
          status?: string
          submitted_at?: string | null
          title?: string
          updated_at?: string
          work_location?: string
        }
        Update: {
          additional_requirements?: string
          application_deadline?: string | null
          attachments?: NonNullable<Json>
          budget_max?: number
          budget_min?: number
          buyer_id?: string
          category?: string
          created_at?: string
          currency?: string
          deliverables?: string
          delivery_date?: string | null
          description?: string
          duration?: string
          experience?: string
          freelancer_count?: string
          id?: string
          languages?: string[]
          milestones?: string
          overdue_notified_at?: string | null
          payment_type?: string
          project_type?: string
          published_at?: string | null
          push_notified_at?: string | null
          questions?: string[]
          reminder_sent_at?: string | null
          requirements?: string
          review_deadline?: string | null
          review_feedback?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          skills?: string[]
          start_date?: string | null
          status?: string
          submitted_at?: string | null
          title?: string
          updated_at?: string
          work_location?: string
        }
        Relationships: []
      }
      message_translations: {
        Row: {
          created_at: string
          id: string
          lang: string
          source_hash: string
          source_text: string
          translated_text: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          lang: string
          source_hash: string
          source_text: string
          translated_text: string
        }
        Update: {
          created_at?: string
          id?: string
          lang?: string
          source_hash?: string
          source_text?: string
          translated_text?: string
        }
        Relationships: []
      }
      messages: {
        Row: {
          attachment_url: string | null
          conversation_id: string | null
          created_at: string | null
          id: string
          is_read: boolean | null
          message: string
          receiver_id: string
          sender_id: string
        }
        ComputedFields: never
        Insert: {
          attachment_url?: string | null
          conversation_id?: string | null
          created_at?: string | null
          id?: string
          is_read?: boolean | null
          message: string
          receiver_id: string
          sender_id: string
        }
        Update: {
          attachment_url?: string | null
          conversation_id?: string | null
          created_at?: string | null
          id?: string
          is_read?: boolean | null
          message?: string
          receiver_id?: string
          sender_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      news_broadcasts: {
        Row: {
          attachment_url: string | null
          audience: string
          body: string
          created_at: string
          created_by: string | null
          id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attachment_url?: string | null
          audience?: string
          body: string
          created_at?: string
          created_by?: string | null
          id?: string
          updated_at?: string
        }
        Update: {
          attachment_url?: string | null
          audience?: string
          body?: string
          created_at?: string
          created_by?: string | null
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
      order_deliveries: {
        Row: {
          created_at: string
          delivered_at: string | null
          delivery_file_url: string | null
          delivery_link: string | null
          delivery_message: string | null
          id: string
          order_id: string
          revision_feedback: string | null
          revision_requested_at: string | null
          status: Database["public"]["Enums"]["delivery_status"] | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          delivered_at?: string | null
          delivery_file_url?: string | null
          delivery_link?: string | null
          delivery_message?: string | null
          id?: string
          order_id: string
          revision_feedback?: string | null
          revision_requested_at?: string | null
          status?: Database["public"]["Enums"]["delivery_status"] | null
        }
        Update: {
          created_at?: string
          delivered_at?: string | null
          delivery_file_url?: string | null
          delivery_link?: string | null
          delivery_message?: string | null
          id?: string
          order_id?: string
          revision_feedback?: string | null
          revision_requested_at?: string | null
          status?: Database["public"]["Enums"]["delivery_status"] | null
        }
        Relationships: [
          {
            foreignKeyName: "order_deliveries_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      order_delivery_files: {
        Row: {
          created_at: string
          delivery_id: string
          file_name: string
          file_size: number | null
          file_type: string | null
          file_url: string
          id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          delivery_id: string
          file_name: string
          file_size?: number | null
          file_type?: string | null
          file_url: string
          id?: string
        }
        Update: {
          created_at?: string
          delivery_id?: string
          file_name?: string
          file_size?: number | null
          file_type?: string | null
          file_url?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "order_delivery_files_delivery_id_fkey"
            columns: ["delivery_id"]
            isOneToOne: false
            referencedRelation: "order_deliveries"
            referencedColumns: ["id"]
          },
        ]
      }
      order_requirement_files: {
        Row: {
          created_at: string | null
          file_name: string
          file_size: number | null
          file_type: string | null
          file_url: string
          id: string
          order_requirement_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          file_name: string
          file_size?: number | null
          file_type?: string | null
          file_url: string
          id?: string
          order_requirement_id: string
        }
        Update: {
          created_at?: string | null
          file_name?: string
          file_size?: number | null
          file_type?: string | null
          file_url?: string
          id?: string
          order_requirement_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "order_requirement_files_order_requirement_id_fkey"
            columns: ["order_requirement_id"]
            isOneToOne: false
            referencedRelation: "order_requirements"
            referencedColumns: ["id"]
          },
        ]
      }
      order_requirements: {
        Row: {
          created_at: string | null
          external_links: string[] | null
          id: string
          instructions: string | null
          order_id: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          external_links?: string[] | null
          id?: string
          instructions?: string | null
          order_id: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          external_links?: string[] | null
          id?: string
          instructions?: string | null
          order_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "order_requirements_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          amount: number
          buyer_id: string
          buyer_service_fee: number
          created_at: string | null
          deadline_reminder_sent_at: string | null
          delivery_deadline: string | null
          delivery_duration_days: number | null
          freelancer_earnings: number | null
          freelancer_id: string
          gig_id: string | null
          id: string
          job_agreement_id: string | null
          order_started_at: string | null
          overdue_at: string | null
          package_name: string | null
          payment_method: string | null
          payment_proof_url: string | null
          payment_status: string | null
          payout_mode: string
          requirements: string | null
          status: Database["public"]["Enums"]["order_status"] | null
          stripe_payment_intent_id: string | null
          stripe_session_id: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          amount?: number
          buyer_id: string
          buyer_service_fee?: number
          created_at?: string | null
          deadline_reminder_sent_at?: string | null
          delivery_deadline?: string | null
          delivery_duration_days?: number | null
          freelancer_earnings?: never
          freelancer_id: string
          gig_id?: string | null
          id?: string
          job_agreement_id?: string | null
          order_started_at?: string | null
          overdue_at?: string | null
          package_name?: string | null
          payment_method?: string | null
          payment_proof_url?: string | null
          payment_status?: string | null
          payout_mode?: string
          requirements?: string | null
          status?: Database["public"]["Enums"]["order_status"] | null
          stripe_payment_intent_id?: string | null
          stripe_session_id?: string | null
          updated_at?: string | null
        }
        Update: {
          amount?: number
          buyer_id?: string
          buyer_service_fee?: number
          created_at?: string | null
          deadline_reminder_sent_at?: string | null
          delivery_deadline?: string | null
          delivery_duration_days?: number | null
          freelancer_earnings?: never
          freelancer_id?: string
          gig_id?: string | null
          id?: string
          job_agreement_id?: string | null
          order_started_at?: string | null
          overdue_at?: string | null
          package_name?: string | null
          payment_method?: string | null
          payment_proof_url?: string | null
          payment_status?: string | null
          payout_mode?: string
          requirements?: string | null
          status?: Database["public"]["Enums"]["order_status"] | null
          stripe_payment_intent_id?: string | null
          stripe_session_id?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "orders_freelancer_id_fkey"
            columns: ["freelancer_id"]
            isOneToOne: false
            referencedRelation: "freelancers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_freelancer_id_fkey"
            columns: ["freelancer_id"]
            isOneToOne: false
            referencedRelation: "public_freelancers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_gig_id_fkey"
            columns: ["gig_id"]
            isOneToOne: false
            referencedRelation: "gigs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_gig_id_fkey"
            columns: ["gig_id"]
            isOneToOne: false
            referencedRelation: "public_gig_rating_stats"
            referencedColumns: ["gig_id"]
          },
          {
            foreignKeyName: "orders_job_agreement_id_fkey"
            columns: ["job_agreement_id"]
            isOneToOne: true
            referencedRelation: "job_agreements"
            referencedColumns: ["id"]
          },
        ]
      }
      platform_settings: {
        Row: {
          escrow_hold_days: number
          homepage_announcement: string | null
          id: boolean
          maintenance_mode: boolean
          platform_fee_percent: number
          updated_at: string
          updated_by: string | null
          withdrawal_min: number
        }
        ComputedFields: never
        Insert: {
          escrow_hold_days?: number
          homepage_announcement?: string | null
          id?: boolean
          maintenance_mode?: boolean
          platform_fee_percent?: number
          updated_at?: string
          updated_by?: string | null
          withdrawal_min?: number
        }
        Update: {
          escrow_hold_days?: number
          homepage_announcement?: string | null
          id?: boolean
          maintenance_mode?: boolean
          platform_fee_percent?: number
          updated_at?: string
          updated_by?: string | null
          withdrawal_min?: number
        }
        Relationships: []
      }
      profiles: {
        Row: {
          bio: string | null
          created_at: string | null
          email: string | null
          full_name: string | null
          id: string
          industry: string | null
          languages: string[] | null
          last_seen: string | null
          location: string | null
          member_since: string | null
          onboarding_role: Database["public"]["Enums"]["app_role"] | null
          preferred_language: string
          professional_title: string | null
          profile_image_url: string | null
          role: Database["public"]["Enums"]["app_role"]
          skills: string[] | null
          updated_at: string | null
          username: string | null
        }
        ComputedFields: never
        Insert: {
          bio?: string | null
          created_at?: string | null
          email?: string | null
          full_name?: string | null
          id: string
          industry?: string | null
          languages?: string[] | null
          last_seen?: string | null
          location?: string | null
          member_since?: string | null
          onboarding_role?: Database["public"]["Enums"]["app_role"] | null
          preferred_language?: string
          professional_title?: string | null
          profile_image_url?: string | null
          role?: Database["public"]["Enums"]["app_role"]
          skills?: string[] | null
          updated_at?: string | null
          username?: string | null
        }
        Update: {
          bio?: string | null
          created_at?: string | null
          email?: string | null
          full_name?: string | null
          id?: string
          industry?: string | null
          languages?: string[] | null
          last_seen?: string | null
          location?: string | null
          member_since?: string | null
          onboarding_role?: Database["public"]["Enums"]["app_role"] | null
          preferred_language?: string
          professional_title?: string | null
          profile_image_url?: string | null
          role?: Database["public"]["Enums"]["app_role"]
          skills?: string[] | null
          updated_at?: string | null
          username?: string | null
        }
        Relationships: []
      }
      push_device_tokens: {
        Row: {
          created_at: string
          id: string
          platform: string
          token: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          platform?: string
          token: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          platform?: string
          token?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      rate_limits: {
        Row: {
          bucket: string
          created_at: string
          id: string
          subject: string
        }
        ComputedFields: never
        Insert: {
          bucket: string
          created_at?: string
          id?: string
          subject: string
        }
        Update: {
          bucket?: string
          created_at?: string
          id?: string
          subject?: string
        }
        Relationships: []
      }
      security_incidents: {
        Row: {
          action: string
          content: string
          context: string
          created_at: string
          findings: NonNullable<Json>
          id: string
          ref_id: string | null
          review_note: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          risk: string
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          content: string
          context: string
          created_at?: string
          findings?: NonNullable<Json>
          id?: string
          ref_id?: string | null
          review_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          risk: string
          status?: string
          user_id: string
        }
        Update: {
          action?: string
          content?: string
          context?: string
          created_at?: string
          findings?: NonNullable<Json>
          id?: string
          ref_id?: string | null
          review_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          risk?: string
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      subcategories: {
        Row: {
          category_id: string
          created_at: string | null
          id: string
          name: string
        }
        ComputedFields: never
        Insert: {
          category_id: string
          created_at?: string | null
          id?: string
          name: string
        }
        Update: {
          category_id?: string
          created_at?: string | null
          id?: string
          name?: string
        }
        Relationships: []
      }
      support_ticket_replies: {
        Row: {
          created_at: string
          id: string
          is_admin: boolean
          message: string
          sender_id: string
          ticket_id: string
          ticket_table: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_admin?: boolean
          message: string
          sender_id: string
          ticket_id: string
          ticket_table: string
        }
        Update: {
          created_at?: string
          id?: string
          is_admin?: boolean
          message?: string
          sender_id?: string
          ticket_id?: string
          ticket_table?: string
        }
        Relationships: []
      }
      support_tickets: {
        Row: {
          category: string | null
          created_at: string | null
          id: string
          message: string
          status: Database["public"]["Enums"]["ticket_status"] | null
          subject: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          created_at?: string | null
          id?: string
          message: string
          status?: Database["public"]["Enums"]["ticket_status"] | null
          subject: string
          user_id: string
        }
        Update: {
          category?: string | null
          created_at?: string | null
          id?: string
          message?: string
          status?: Database["public"]["Enums"]["ticket_status"] | null
          subject?: string
          user_id?: string
        }
        Relationships: []
      }
      system_conversations: {
        Row: {
          created_at: string
          id: string
          last_message: string | null
          last_message_at: string | null
          status: string
          type: Database["public"]["Enums"]["system_convo_type"]
          unread_admin: number
          unread_user: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          last_message?: string | null
          last_message_at?: string | null
          status?: string
          type: Database["public"]["Enums"]["system_convo_type"]
          unread_admin?: number
          unread_user?: number
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          last_message?: string | null
          last_message_at?: string | null
          status?: string
          type?: Database["public"]["Enums"]["system_convo_type"]
          unread_admin?: number
          unread_user?: number
          user_id?: string
        }
        Relationships: []
      }
      system_messages: {
        Row: {
          admin_id: string | null
          attachment_url: string | null
          body: string
          broadcast_id: string | null
          conversation_id: string
          created_at: string
          id: string
          is_read_admin: boolean
          is_read_user: boolean
          sender_type: Database["public"]["Enums"]["system_sender_type"]
        }
        ComputedFields: never
        Insert: {
          admin_id?: string | null
          attachment_url?: string | null
          body?: string
          broadcast_id?: string | null
          conversation_id: string
          created_at?: string
          id?: string
          is_read_admin?: boolean
          is_read_user?: boolean
          sender_type: Database["public"]["Enums"]["system_sender_type"]
        }
        Update: {
          admin_id?: string | null
          attachment_url?: string | null
          body?: string
          broadcast_id?: string | null
          conversation_id?: string
          created_at?: string
          id?: string
          is_read_admin?: boolean
          is_read_user?: boolean
          sender_type?: Database["public"]["Enums"]["system_sender_type"]
        }
        Relationships: [
          {
            foreignKeyName: "system_messages_broadcast_id_fkey"
            columns: ["broadcast_id"]
            isOneToOne: false
            referencedRelation: "news_broadcasts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "system_messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "system_conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      user_reports: {
        Row: {
          admin_notes: string | null
          category: string
          context_url: string | null
          created_at: string
          details: string | null
          id: string
          reason: string
          related_gig_id: string | null
          related_message_id: string | null
          related_order_id: string | null
          reported_user_id: string | null
          reporter_id: string
          resolved_at: string | null
          resolved_by: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          category?: string
          context_url?: string | null
          created_at?: string
          details?: string | null
          id?: string
          reason: string
          related_gig_id?: string | null
          related_message_id?: string | null
          related_order_id?: string | null
          reported_user_id?: string | null
          reporter_id: string
          resolved_at?: string | null
          resolved_by?: string | null
          status?: string
        }
        Update: {
          admin_notes?: string | null
          category?: string
          context_url?: string | null
          created_at?: string
          details?: string | null
          id?: string
          reason?: string
          related_gig_id?: string | null
          related_message_id?: string | null
          related_order_id?: string | null
          reported_user_id?: string | null
          reporter_id?: string
          resolved_at?: string | null
          resolved_by?: string | null
          status?: string
        }
        Relationships: []
      }
      user_restrictions: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          kind: string
          reason: string | null
          until: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          kind: string
          reason?: string | null
          until: string
          user_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          kind?: string
          reason?: string | null
          until?: string
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      user_warnings: {
        Row: {
          created_at: string
          expires_at: string | null
          id: string
          issued_by: string
          reason: string
          removal_reason: string | null
          removed_at: string | null
          removed_by: string | null
          severity: string
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at?: string | null
          id?: string
          issued_by: string
          reason: string
          removal_reason?: string | null
          removed_at?: string | null
          removed_by?: string | null
          severity?: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          expires_at?: string | null
          id?: string
          issued_by?: string
          reason?: string
          removal_reason?: string | null
          removed_at?: string | null
          removed_by?: string | null
          severity?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      verification_documents: {
        Row: {
          document_type: string
          document_url: string
          id: string
          note: string | null
          personal_info: Json | null
          professional_info: Json | null
          status: Database["public"]["Enums"]["verification_status"] | null
          submitted_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          document_type?: string
          document_url: string
          id?: string
          note?: string | null
          personal_info?: Json | null
          professional_info?: Json | null
          status?: Database["public"]["Enums"]["verification_status"] | null
          submitted_at?: string | null
          user_id: string
        }
        Update: {
          document_type?: string
          document_url?: string
          id?: string
          note?: string | null
          personal_info?: Json | null
          professional_info?: Json | null
          status?: Database["public"]["Enums"]["verification_status"] | null
          submitted_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      vip_memberships: {
        Row: {
          activated_at: string | null
          created_at: string
          expires_at: string | null
          freelancer_id: string | null
          granted_by: string | null
          id: string
          notes: string | null
          payment_status: string
          tier: Database["public"]["Enums"]["vip_tier"]
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          activated_at?: string | null
          created_at?: string
          expires_at?: string | null
          freelancer_id?: string | null
          granted_by?: string | null
          id?: string
          notes?: string | null
          payment_status?: string
          tier: Database["public"]["Enums"]["vip_tier"]
          updated_at?: string
          user_id: string
        }
        Update: {
          activated_at?: string | null
          created_at?: string
          expires_at?: string | null
          freelancer_id?: string | null
          granted_by?: string | null
          id?: string
          notes?: string | null
          payment_status?: string
          tier?: Database["public"]["Enums"]["vip_tier"]
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      wallets: {
        Row: {
          balance: number | null
          id: string
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          balance?: number | null
          id?: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          balance?: number | null
          id?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      withdrawals: {
        Row: {
          account_number: string | null
          amount: number
          bank_name: string | null
          city: string | null
          country: string | null
          country_code: string | null
          fee_amount: number
          fee_percent: number
          freelancer_id: string
          id: string
          method: string | null
          mobile_number: string | null
          mobile_provider: string | null
          net_amount: number
          processed_at: string | null
          reason: string | null
          receiver_first_name: string | null
          receiver_last_name: string | null
          receiver_middle_name: string | null
          requested_at: string | null
          status: Database["public"]["Enums"]["withdrawal_status"] | null
          swift_code: string | null
        }
        ComputedFields: never
        Insert: {
          account_number?: string | null
          amount: number
          bank_name?: string | null
          city?: string | null
          country?: string | null
          country_code?: string | null
          fee_amount?: number
          fee_percent?: number
          freelancer_id: string
          id?: string
          method?: string | null
          mobile_number?: string | null
          mobile_provider?: string | null
          net_amount?: number
          processed_at?: string | null
          reason?: string | null
          receiver_first_name?: string | null
          receiver_last_name?: string | null
          receiver_middle_name?: string | null
          requested_at?: string | null
          status?: Database["public"]["Enums"]["withdrawal_status"] | null
          swift_code?: string | null
        }
        Update: {
          account_number?: string | null
          amount?: number
          bank_name?: string | null
          city?: string | null
          country?: string | null
          country_code?: string | null
          fee_amount?: number
          fee_percent?: number
          freelancer_id?: string
          id?: string
          method?: string | null
          mobile_number?: string | null
          mobile_provider?: string | null
          net_amount?: number
          processed_at?: string | null
          reason?: string | null
          receiver_first_name?: string | null
          receiver_last_name?: string | null
          receiver_middle_name?: string | null
          requested_at?: string | null
          status?: Database["public"]["Enums"]["withdrawal_status"] | null
          swift_code?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "withdrawals_freelancer_id_fkey"
            columns: ["freelancer_id"]
            isOneToOne: false
            referencedRelation: "freelancers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "withdrawals_freelancer_id_fkey"
            columns: ["freelancer_id"]
            isOneToOne: false
            referencedRelation: "public_freelancers"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      public_freelancers: {
        Row: {
          bio: string | null
          blue_tick_granted_at: string | null
          completed_orders: number | null
          created_at: string | null
          education_level: string | null
          has_blue_tick: boolean | null
          id: string | null
          is_featured: boolean | null
          is_verified: boolean | null
          professional_title: string | null
          rating: number | null
          skills: string[] | null
          software_tools: Json | null
          user_id: string | null
          verified_at: string | null
          years_experience: string | null
        }
        ComputedFields: never
        Insert: {
          bio?: string | null
          blue_tick_granted_at?: string | null
          completed_orders?: number | null
          created_at?: string | null
          education_level?: string | null
          has_blue_tick?: boolean | null
          id?: string | null
          is_featured?: boolean | null
          is_verified?: boolean | null
          professional_title?: string | null
          rating?: number | null
          skills?: string[] | null
          software_tools?: Json | null
          user_id?: string | null
          verified_at?: string | null
          years_experience?: string | null
        }
        Update: {
          bio?: string | null
          blue_tick_granted_at?: string | null
          completed_orders?: number | null
          created_at?: string | null
          education_level?: string | null
          has_blue_tick?: boolean | null
          id?: string | null
          is_featured?: boolean | null
          is_verified?: boolean | null
          professional_title?: string | null
          rating?: number | null
          skills?: string[] | null
          software_tools?: Json | null
          user_id?: string | null
          verified_at?: string | null
          years_experience?: string | null
        }
        Relationships: []
      }
      public_gig_rating_stats: {
        Row: {
          avg_rating: number | null
          gig_id: string | null
          review_count: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      public_gig_reviews: {
        Row: {
          comment: string | null
          created_at: string | null
          gig_id: string | null
          id: string | null
          rating: number | null
          reviewer_image: string | null
          reviewer_name: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "gig_reviews_gig_id_fkey"
            columns: ["gig_id"]
            isOneToOne: false
            referencedRelation: "gigs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gig_reviews_gig_id_fkey"
            columns: ["gig_id"]
            isOneToOne: false
            referencedRelation: "public_gig_rating_stats"
            referencedColumns: ["gig_id"]
          },
        ]
      }
      public_profiles: {
        Row: {
          bio: string | null
          created_at: string | null
          full_name: string | null
          id: string | null
          languages: string[] | null
          last_seen: string | null
          location: string | null
          member_since: string | null
          professional_title: string | null
          profile_image_url: string | null
          role: Database["public"]["Enums"]["app_role"] | null
          skills: string[] | null
          username: string | null
        }
        ComputedFields: never
        Insert: {
          bio?: string | null
          created_at?: string | null
          full_name?: string | null
          id?: string | null
          languages?: string[] | null
          last_seen?: string | null
          location?: string | null
          member_since?: string | null
          professional_title?: string | null
          profile_image_url?: string | null
          role?: Database["public"]["Enums"]["app_role"] | null
          skills?: string[] | null
          username?: string | null
        }
        Update: {
          bio?: string | null
          created_at?: string | null
          full_name?: string | null
          id?: string | null
          languages?: string[] | null
          last_seen?: string | null
          location?: string | null
          member_since?: string | null
          professional_title?: string | null
          profile_image_url?: string | null
          role?: Database["public"]["Enums"]["app_role"] | null
          skills?: string[] | null
          username?: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      academy_can_view_course: { Args: { _course: string }; Returns: boolean }
      academy_confirm_payment: {
        Args: { _amount: number; _enrollment_id: string; _reference: string }
        Returns: string
      }
      academy_course_classmates: {
        Args: { _course: string }
        Returns: {
          avatar_url: string
          full_name: string
          id: string
          is_instructor: boolean
        }[]
      }
      academy_course_owner: { Args: { _course: string }; Returns: string }
      academy_course_students: {
        Args: { _course: string }
        Returns: {
          email: string
          enrolled_at: string
          full_name: string
          profile_image_url: string
          student_id: string
        }[]
      }
      academy_exam_answer: {
        Args: { _answer: number; _game: string; _index: number }
        Returns: number
      }
      academy_exam_control: {
        Args: { _action: string; _game: string }
        Returns: undefined
      }
      academy_exam_course_games: {
        Args: { _course: string }
        Returns: {
          created_at: string
          id: string
          phase: string
          title: string
        }[]
      }
      academy_exam_join: { Args: { _game: string }; Returns: undefined }
      academy_exam_question_limit: { Args: { _plan: string }; Returns: number }
      academy_exam_save: {
        Args: {
          _course: string
          _id?: string
          _questions: Json
          _title: string
        }
        Returns: string
      }
      academy_exam_start: { Args: { _exam: string }; Returns: string }
      academy_exam_state: { Args: { _game: string }; Returns: Json }
      academy_follower_count: { Args: { _instructor: string }; Returns: number }
      academy_has_access: { Args: { _lesson: string }; Returns: boolean }
      academy_is_live_session_host: {
        Args: { _session_id: string }
        Returns: boolean
      }
      academy_people: {
        Args: { _ids: string[] }
        Returns: {
          avatar_url: string
          bio: string
          full_name: string
          id: string
          title: string
        }[]
      }
      academy_post_live_announcement: {
        Args: { _body: string; _session: string }
        Returns: undefined
      }
      academy_request_withdrawal: {
        Args: { _amount: number; _destination: string }
        Returns: string
      }
      academy_review_withdrawal: {
        Args: {
          _decision: string
          _id: string
          _note?: string
          _reference?: string
        }
        Returns: undefined
      }
      academy_set_live_invites: {
        Args: { _session: string; _students: string[] }
        Returns: number
      }
      accept_job_agreement: {
        Args: { _agreement_id: string }
        Returns: undefined
      }
      accept_order_delivery: { Args: { _order_id: string }; Returns: undefined }
      admin_delete_news: { Args: { _broadcast_id: string }; Returns: number }
      admin_delete_orders: { Args: { _ids: string[] }; Returns: number }
      admin_get_profiles: {
        Args: { _ids: string[] }
        Returns: {
          bio: string
          created_at: string
          email: string
          full_name: string
          id: string
          industry: string
          last_seen: string
          location: string
          member_since: string
          professional_title: string
          profile_image_url: string
          role: Database["public"]["Enums"]["app_role"]
          username: string
        }[]
      }
      admin_grant_blue_tick: {
        Args: { _application_id?: string; _notes?: string; _user_id: string }
        Returns: undefined
      }
      admin_issue_user_warning: {
        Args: {
          _expires_at?: string
          _reason: string
          _severity?: string
          _user_id: string
        }
        Returns: string
      }
      admin_overdue_orders: {
        Args: Record<PropertyKey, never>
        Returns: {
          amount: number
          buyer_email: string
          buyer_id: string
          buyer_name: string
          delivery_deadline: string
          freelancer_email: string
          freelancer_name: string
          freelancer_user_id: string
          gig_title: string
          id: string
          overdue_at: string
          package_name: string
          status: string
        }[]
      }
      admin_reject_blue_tick: {
        Args: { _application_id: string; _notes?: string }
        Returns: undefined
      }
      admin_remove_user_warning: {
        Args: { _reason: string; _warning_id: string }
        Returns: undefined
      }
      admin_remove_vip: { Args: { _user_id: string }; Returns: undefined }
      admin_request_blue_tick_info: {
        Args: { _application_id: string; _reason: string }
        Returns: undefined
      }
      admin_review_gig: {
        Args: {
          _decision: string
          _feedback?: string
          _gig_id: string
          _issues?: string[]
        }
        Returns: string
      }
      admin_review_security_incident: {
        Args: { _days?: number; _decision: string; _id: string; _note?: string }
        Returns: undefined
      }
      admin_revoke_blue_tick: {
        Args: { _reason?: string; _user_id: string }
        Returns: undefined
      }
      admin_set_explore_order: {
        Args: { _gig_ids: string[] }
        Returns: undefined
      }
      admin_set_vip: {
        Args: {
          _tier: Database["public"]["Enums"]["vip_tier"]
          _user_id: string
        }
        Returns: undefined
      }
      admin_update_news: {
        Args: { _attachment_url?: string; _body: string; _broadcast_id: string }
        Returns: undefined
      }
      bootstrap_system_conversations: {
        Args: { _user_id: string }
        Returns: undefined
      }
      broadcast_news: {
        Args: { _attachment_url: string; _audience: string; _body: string }
        Returns: number
      }
      build_freelancer_cv: { Args: Record<PropertyKey, never>; Returns: Json }
      buyer_acquisition_summary: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      buyer_follower_count: { Args: { _buyer_id: string }; Returns: number }
      can_view_gig: {
        Args: {
          _freelancer_id: string
          _gig_id: string
          _review: string
          _status: Database["public"]["Enums"]["gig_status"]
        }
        Returns: boolean
      }
      can_view_profile: {
        Args: { _target: string; _viewer: string }
        Returns: boolean
      }
      check_job_review_deadlines: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      check_rate_limit: {
        Args: {
          _bucket: string
          _limit: number
          _subject?: string
          _window_seconds: number
        }
        Returns: Json
      }
      complete_role_onboarding: {
        Args: {
          _bio?: string
          _country: string
          _full_name: string
          _industry?: string
          _languages?: string[]
          _primary_skill?: string
          _professional_title?: string
          _profile_image_url?: string
          _role: string
        }
        Returns: Json
      }
      delete_dispute_message: { Args: { _message_id: string }; Returns: Json }
      delete_gig: { Args: { _gig_id: string }; Returns: Json }
      delete_message: { Args: { _message_id: string }; Returns: Json }
      delete_message_attachment: {
        Args: { _message_id: string }
        Returns: Json
      }
      delete_system_message: { Args: { _message_id: string }; Returns: Json }
      delete_system_message_attachment: {
        Args: { _message_id: string }
        Returns: Json
      }
      detect_offplatform_contact: { Args: { _text: string }; Returns: Json }
      dispatch_notification_emails: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      effective_user_role: {
        Args: { _user_id: string }
        Returns: Database["public"]["Enums"]["app_role"]
      }
      expire_vip_memberships: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      finalize_job_payment: {
        Args: {
          _agreement_id: string
          _amount: number
          _buyer_id: string
          _intent: string
          _session?: string
        }
        Returns: string
      }
      freelancer_privileged_fields_unchanged: {
        Args: { _id: string; _new_values: Json }
        Returns: boolean
      }
      freelancer_privileged_snapshot: { Args: { _id: string }; Returns: Json }
      get_account_state: { Args: Record<PropertyKey, never>; Returns: Json }
      get_blue_tick_eligibility: { Args: { _user_id?: string }; Returns: Json }
      get_connection_state: {
        Args: { _freelancer_user_id: string }
        Returns: Json
      }
      get_freelancer_earnings: {
        Args: { _ids?: string[] }
        Returns: {
          id: string
          total_earnings: number
          user_id: string
        }[]
      }
      get_freelancer_gig_limit: {
        Args: { _freelancer_id: string }
        Returns: number
      }
      get_job_buyer: { Args: { _job_id: string }; Returns: Json }
      get_or_create_agreement_conversation: {
        Args: { _agreement_id: string }
        Returns: string
      }
      get_top_ranked_freelancers: {
        Args: { _limit?: number }
        Returns: {
          avatar: string
          freelancer_id: string
          full_name: string
          ranking_score: number
          skill: string
          user_id: string
          username: string
        }[]
      }
      get_withdrawal_fee_percent: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      gig_owner_user: { Args: { _freelancer_id: string }; Returns: string }
      gig_review_bypass: { Args: Record<PropertyKey, never>; Returns: boolean }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_admin_user: { Args: { _user_id: string }; Returns: boolean }
      is_approved_instructor: { Args: { _uid: string }; Returns: string }
      is_course_member: {
        Args: { _course: string; _uid: string }
        Returns: boolean
      }
      is_dispute_participant: {
        Args: { _dispute_id: string; _user_id: string }
        Returns: boolean
      }
      is_email_verified: { Args: { _user_id?: string }; Returns: boolean }
      is_founder_user: { Args: { _user_id: string }; Returns: boolean }
      is_listed_freelancer: {
        Args: { _freelancer_id: string }
        Returns: boolean
      }
      is_official_attachment: { Args: { _name: string }; Returns: boolean }
      is_public_profile: { Args: { _id: string }; Returns: boolean }
      job_applicant_can_view: { Args: { _job_id: string }; Returns: boolean }
      jobs_notify: {
        Args: { _body: string; _user: string }
        Returns: undefined
      }
      jobs_validate: {
        Args: {
          _j: Omit<
            Database["public"]["Tables"]["jobs"]["Row"],
            Database["public"]["Tables"]["jobs"]["ComputedFields"]
          >
        }
        Returns: undefined
      }
      list_founders: {
        Args: Record<PropertyKey, never>
        Returns: {
          full_name: string
          last_seen: string
          profile_image_url: string
          user_id: string
          username: string
        }[]
      }
      list_news_broadcasts: {
        Args: Record<PropertyKey, never>
        Returns: {
          attachment_url: string
          audience: string
          body: string
          created_at: string
          created_by: string
          delivered: number
          id: string
          read_count: number
          updated_at: string
        }[]
      }
      news_audience_matches: {
        Args: { _audience: string; _user_id: string }
        Returns: boolean
      }
      notify_gig_owner: {
        Args: { _body: string; _user_id: string }
        Returns: undefined
      }
      order_is_freelancer_visible: {
        Args: { _order_id: string }
        Returns: boolean
      }
      order_package_duration_days: {
        Args: { _gig_id: string; _package_name: string }
        Returns: number
      }
      platform_stats: {
        Args: Record<PropertyKey, never>
        Returns: {
          active_gigs: number
          freelancers: number
        }[]
      }
      publish_news: {
        Args: { _attachment_url?: string; _audience?: string; _body: string }
        Returns: Json
      }
      replace_message_attachment: {
        Args: { _label: string; _message_id: string; _url: string }
        Returns: Json
      }
      replace_system_message_attachment: {
        Args: { _label: string; _message_id: string; _url: string }
        Returns: Json
      }
      report_content_scan: {
        Args: { _content: string; _context: string; _ref_id?: string }
        Returns: Json
      }
      request_connection: {
        Args: {
          _freelancer_user_id: string
          _gig_id?: string
          _message: string
        }
        Returns: Json
      }
      respond_connection_request: {
        Args: { _decision: string; _request_id: string }
        Returns: Json
      }
      review_academy_course: {
        Args: { _decision: string; _id: string; _reason: string }
        Returns: undefined
      }
      review_buyer_job: {
        Args: { _action: string; _feedback?: string; _job_id: string }
        Returns: {
          additional_requirements: string
          application_deadline: string | null
          attachments: NonNullable<Json>
          budget_max: number
          budget_min: number
          buyer_id: string
          category: string
          created_at: string
          currency: string
          deliverables: string
          delivery_date: string | null
          description: string
          duration: string
          experience: string
          freelancer_count: string
          id: string
          languages: string[]
          milestones: string
          overdue_notified_at: string | null
          payment_type: string
          project_type: string
          published_at: string | null
          push_notified_at: string | null
          questions: string[]
          reminder_sent_at: string | null
          requirements: string
          review_deadline: string | null
          review_feedback: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          skills: string[]
          start_date: string | null
          status: string
          submitted_at: string | null
          title: string
          updated_at: string
          work_location: string
        }
        SetofOptions: {
          from: "*"
          to: "jobs"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      review_instructor_application: {
        Args: {
          _decision: string
          _id: string
          _notes: string
          _reason: string
        }
        Returns: undefined
      }
      review_job_application: {
        Args: { _application_id: string; _status: string }
        Returns: string
      }
      save_blue_tick_application_draft:
        | {
            Args: {
              _experience?: string
              _project_summary?: string
              _social_links?: Json
              _specialties?: string[]
            }
            Returns: string
          }
        | {
            Args: {
              _experience?: string
              _id_back_url?: string
              _id_front_url?: string
              _project_summary?: string
              _selfie_url?: string
              _social_links?: Json
              _specialties?: string[]
            }
            Returns: string
          }
        | {
            Args: {
              _current_step?: number
              _experience?: string
              _id_back_url?: string
              _id_front_url?: string
              _id_type?: string
              _project_summary?: string
              _selfie_url?: string
              _social_links?: Json
              _specialties?: string[]
              _years_experience?: string
            }
            Returns: string
          }
      save_buyer_job: {
        Args: { _job_id?: string; _payload: Json; _submit?: boolean }
        Returns: {
          additional_requirements: string
          application_deadline: string | null
          attachments: NonNullable<Json>
          budget_max: number
          budget_min: number
          buyer_id: string
          category: string
          created_at: string
          currency: string
          deliverables: string
          delivery_date: string | null
          description: string
          duration: string
          experience: string
          freelancer_count: string
          id: string
          languages: string[]
          milestones: string
          overdue_notified_at: string | null
          payment_type: string
          project_type: string
          published_at: string | null
          push_notified_at: string | null
          questions: string[]
          reminder_sent_at: string | null
          requirements: string
          review_deadline: string | null
          review_feedback: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          skills: string[]
          start_date: string | null
          status: string
          submitted_at: string | null
          title: string
          updated_at: string
          work_location: string
        }
        SetofOptions: {
          from: "*"
          to: "jobs"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      search_gig_tags: {
        Args: { p_limit?: number; p_query?: string }
        Returns: {
          gig_count: number
          tag: string
        }[]
      }
      search_gigs: {
        Args: {
          p_category?: string
          p_limit?: number
          p_location?: string
          p_max_price?: number
          p_min_price?: number
          p_min_rating?: number
          p_offset?: number
          p_query?: string
          p_subcategory?: string
        }
        Returns: {
          avg_rating: number
          base_price: number
          category_slug: string
          completed_orders: number
          delivery_time_days: number
          freelancer_avatar: string
          freelancer_id: string
          freelancer_location: string
          freelancer_name: string
          freelancer_username: string
          gig_id: string
          gig_slug: string
          gig_tags: string[]
          gig_title: string
          has_blue_tick: boolean
          images: string[]
          is_featured: boolean
          is_online: boolean
          is_verified: boolean
          relevance: number
          review_count: number
          subcategory_slug: string
          thumbnail_url: string
          total_count: number
          vip_expires_at: string
          vip_tier: string
        }[]
      }
      set_buyer_job_status: {
        Args: { _job_id: string; _status: string }
        Returns: undefined
      }
      set_freelancer_ranking_score: {
        Args: { _freelancer_id: string; _score: number }
        Returns: number
      }
      set_job_agreement_terms: {
        Args: { _agreement_id: string; _days: number; _price: number }
        Returns: undefined
      }
      set_onboarding_role: { Args: { _role: string }; Returns: string }
      shares_order_with_freelancer: {
        Args: { _freelancer_id: string; _viewer: string }
        Returns: boolean
      }
      slugify: { Args: { _txt: string }; Returns: string }
      storage_ref_from_url: { Args: { _url: string }; Returns: Json }
      submit_blue_tick_application: {
        Args: { _application_id: string }
        Returns: undefined
      }
      submit_gig_for_review: { Args: { _gig_id: string }; Returns: string }
      submit_job_application: {
        Args: {
          _answers: Json
          _cv_path: string
          _days: number
          _job_id: string
          _price: number
          _proposal: string
        }
        Returns: string
      }
      sync_profile_role: { Args: { _user_id: string }; Returns: undefined }
      touch_last_seen: { Args: Record<PropertyKey, never>; Returns: undefined }
      user_owns_support_ticket: {
        Args: { _ticket_id: string; _ticket_table: string; _user_id: string }
        Returns: boolean
      }
    }
    Enums: {
      app_role:
        | "freelancer"
        | "buyer"
        | "admin"
        | "super_admin"
        | "user"
        | "founder"
      delivery_status: "submitted" | "approved" | "revision_requested"
      dispute_sender_role: "buyer" | "freelancer" | "admin"
      gig_status: "active" | "paused" | "draft"
      media_type: "image" | "video" | "document"
      order_status:
        | "pending"
        | "in_progress"
        | "delivered"
        | "completed"
        | "cancelled"
        | "disputed"
      system_convo_type: "support" | "news"
      system_sender_type: "user" | "admin" | "system"
      ticket_status: "open" | "in_progress" | "resolved"
      verification_status: "pending" | "approved" | "rejected"
      vip_tier: "golden" | "platinum"
      withdrawal_status: "pending" | "approved" | "rejected" | "completed"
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
  public: {
    Enums: {
      app_role: [
        "freelancer",
        "buyer",
        "admin",
        "super_admin",
        "user",
        "founder",
      ],
      delivery_status: ["submitted", "approved", "revision_requested"],
      dispute_sender_role: ["buyer", "freelancer", "admin"],
      gig_status: ["active", "paused", "draft"],
      media_type: ["image", "video", "document"],
      order_status: [
        "pending",
        "in_progress",
        "delivered",
        "completed",
        "cancelled",
        "disputed",
      ],
      system_convo_type: ["support", "news"],
      system_sender_type: ["user", "admin", "system"],
      ticket_status: ["open", "in_progress", "resolved"],
      verification_status: ["pending", "approved", "rejected"],
      vip_tier: ["golden", "platinum"],
      withdrawal_status: ["pending", "approved", "rejected", "completed"],
    },
  },
} as const
