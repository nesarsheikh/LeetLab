import subprocess
import sys
import time
import tempfile
import os


def execute_code(source_code: str, language: str = "python", stdin: str = ""):
    start_time = time.perf_counter()
    language = language.lower()

    try:
        with tempfile.TemporaryDirectory() as temp_dir:

            if language == "python":
                command = [sys.executable, "-c", source_code]

            elif language == "javascript":
                file_path = os.path.join(temp_dir, "main.js")

                with open(file_path, "w", encoding="utf-8") as file:
                    file.write(source_code)

                command = ["node", file_path]

            elif language == "c":
                file_path = os.path.join(temp_dir, "main.c")
                output_path = os.path.join(temp_dir, "main.exe")

                with open(file_path, "w", encoding="utf-8") as file:
                    file.write(source_code)

                compile_result = subprocess.run(
                    ["gcc", file_path, "-o", output_path],
                    capture_output=True,
                    text=True,
                    timeout=10,
                )

                if compile_result.returncode != 0:
                    return {
                        "stdout": "",
                        "stderr": compile_result.stderr,
                        "status": "ERROR",
                        "time": f"{time.perf_counter() - start_time:.4f} s",
                    }

                command = [output_path]

            elif language == "cpp":
                file_path = os.path.join(temp_dir, "main.cpp")
                output_path = os.path.join(temp_dir, "main.exe")

                with open(file_path, "w", encoding="utf-8") as file:
                    file.write(source_code)

                compile_result = subprocess.run(
                    ["g++", file_path, "-o", output_path],
                    capture_output=True,
                    text=True,
                    timeout=10,
                )

                if compile_result.returncode != 0:
                    return {
                        "stdout": "",
                        "stderr": compile_result.stderr,
                        "status": "ERROR",
                        "time": f"{time.perf_counter() - start_time:.4f} s",
                    }

                command = [output_path]

            elif language == "java":
                file_path = os.path.join(temp_dir, "Main.java")

                with open(file_path, "w", encoding="utf-8") as file:
                    file.write(source_code)

                compile_result = subprocess.run(
                    ["javac", file_path],
                    capture_output=True,
                    text=True,
                    timeout=10,
                    cwd=temp_dir,
                )

                if compile_result.returncode != 0:
                    return {
                        "stdout": "",
                        "stderr": compile_result.stderr,
                        "status": "ERROR",
                        "time": f"{time.perf_counter() - start_time:.4f} s",
                    }

                command = ["java", "-cp", temp_dir, "Main"]

            else:
                return {
                    "stdout": "",
                    "stderr": "Unsupported programming language",
                    "status": "ERROR",
                    "time": "0.0000 s",
                }

            result = subprocess.run(
                command,
                input=stdin,
                capture_output=True,
                text=True,
                timeout=5,
            )

            return {
                "stdout": result.stdout,
                "stderr": result.stderr,
                "status": "COMPLETED" if result.returncode == 0 else "ERROR",
                "time": f"{time.perf_counter() - start_time:.4f} s",
            }

    except subprocess.TimeoutExpired:
        return {
            "stdout": "",
            "stderr": "Execution time limit exceeded",
            "status": "TIME_LIMIT_EXCEEDED",
            "time": f"{time.perf_counter() - start_time:.4f} s",
        }

    except FileNotFoundError as error:
        return {
            "stdout": "",
            "stderr": f"Required compiler or runtime not installed: {error}",
            "status": "ERROR",
            "time": f"{time.perf_counter() - start_time:.4f} s",
        }


# Backward compatibility with existing Python calls
def execute_python_code(source_code: str, stdin: str = ""):
    return execute_code(source_code, "python", stdin)
