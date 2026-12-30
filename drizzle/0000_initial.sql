CREATE TABLE courses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name varchar(160) NOT NULL,
  code varchar(40) NOT NULL DEFAULT '',
  term varchar(80) NOT NULL DEFAULT '',
  school varchar(120) NOT NULL DEFAULT '',
  source_file_name varchar(255),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE course_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id uuid NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  title varchar(160) NOT NULL,
  event_date date NOT NULL,
  event_time varchar(5),
  event_type varchar(24) NOT NULL,
  source_quote text NOT NULL DEFAULT '',
  source_page integer,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX course_events_course_date_idx ON course_events (course_id, event_date);
