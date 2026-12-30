ALTER TABLE courses
  ADD COLUMN final_exam_date_pending boolean NOT NULL DEFAULT false,
  ADD COLUMN final_exam_source_quote text NOT NULL DEFAULT '',
  ADD COLUMN final_exam_source_page integer;
