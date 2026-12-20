import React, { Component, type ErrorInfo, type ReactNode } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { recordNonFatalError, trackEvent } from "./firebase-monitoring.service";

interface MonitoringErrorBoundaryProps {
  children: ReactNode;
}

interface MonitoringErrorBoundaryState {
  hasError: boolean;
}

export class MonitoringErrorBoundary extends Component<
  MonitoringErrorBoundaryProps,
  MonitoringErrorBoundaryState
> {
  public state: MonitoringErrorBoundaryState = {
    hasError: false,
  };

  public static getDerivedStateFromError(): MonitoringErrorBoundaryState {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    const firstFrame =
      errorInfo.componentStack
        ?.split("\n")
        .map((line) => line.trim())
        .find((line) => line.length > 0) ?? "unknown";

    void recordNonFatalError(error, "react_error_boundary", {
      component_frame: firstFrame,
      error_name: error.name || "Error",
    });

    void trackEvent("app_render_error", {
      error_name: error.name || "Error",
      component_frame: firstFrame,
    });
  }

  private handleReset = (): void => {
    this.setState({ hasError: false });
  };

  public render(): ReactNode {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <View style={styles.container}>
        <View style={styles.card}>
          <Text style={styles.badge}>KHÔI PHỤC ỨNG DỤNG</Text>
          <Text style={styles.title}>Đã xảy ra sự cố hiển thị</Text>
          <Text style={styles.body}>
            Sự cố kỹ thuật đã được ghi nhận ẩn danh để nhóm phát triển khắc phục. Bạn hãy thử tải
            lại màn hình.
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={this.handleReset}
            style={({ pressed }) => [styles.button, pressed ? styles.buttonPressed : null]}
          >
            <Text style={styles.buttonText}>Thử tải lại</Text>
          </Pressable>
        </View>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F8FAFC",
    padding: 24,
  },
  card: {
    width: "100%",
    maxWidth: 420,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    padding: 24,
    gap: 12,
  },
  badge: {
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 0.8,
    color: "#675ED0",
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    color: "#0F172A",
  },
  body: {
    fontSize: 14,
    lineHeight: 20,
    color: "#475569",
  },
  button: {
    marginTop: 8,
    backgroundColor: "#675ED0",
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: "center",
  },
  buttonPressed: {
    opacity: 0.85,
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "600",
  },
});

